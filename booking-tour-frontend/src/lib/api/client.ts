import { env } from "@/lib/config/env";
import { authSession } from "@/lib/auth/session";
import { ApiError, type ApiResponse } from "@/types/api";
import type { LoginResponse } from "@/types/auth";

type JsonValue = Record<string, unknown> | unknown[] | string | number | boolean | null;

function isApiResponse<T>(value: unknown): value is ApiResponse<T> {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.success === "boolean" &&
    typeof record.status === "number" &&
    typeof record.code === "string" &&
    typeof record.message === "string" &&
    "data" in record
  );
}

async function readPayload(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as JsonValue;
  } catch {
    throw new ApiError("Phản hồi từ server không phải JSON hợp lệ.", response.status);
  }
}

function unwrap<T>(response: Response, payload: unknown): T {
  if (!isApiResponse<T>(payload)) {
    throw new ApiError(
      "Phản hồi backend không đúng ApiResponse<T> đã được tài liệu hóa.",
      response.status,
    );
  }

  if (!response.ok || !payload.success) {
    throw new ApiError(
      payload.message || `HTTP ${response.status}`,
      response.status,
      payload.code,
      payload.errors,
    );
  }

  return payload.data;
}

async function request<T>(path: string, init: RequestInit, token?: string | null): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      ...init,
      headers: {
        // FormData: the browser sets multipart/form-data with its boundary itself.
        ...(init.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers ?? {}),
      },
      cache: "no-store",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch";
    throw new ApiError(
      `Không thể kết nối đến máy chủ backend (${msg}). Vui lòng kiểm tra lại backend.`,
      503,
      "NETWORK_ERROR",
    );
  }

  const payload = await readPayload(response);
  return unwrap<T>(response, payload);
}

export async function publicApiClient<T>(path: string, init: RequestInit = {}) {
  return request<T>(path, init);
}

let refreshPromise: Promise<LoginResponse> | null = null;

async function refreshSession() {
  const refreshToken = authSession.refreshToken();
  if (!refreshToken) throw new ApiError("Phiên đăng nhập đã hết hạn.", 401, "UNAUTHORIZED");

  if (!refreshPromise) {
    refreshPromise = publicApiClient<LoginResponse>("/api/auth/refresh-token", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    }).finally(() => {
      refreshPromise = null;
    });
  }

  const refreshed = await refreshPromise;
  authSession.saveTokens(refreshed.accessToken, refreshed.refreshToken);
  if (refreshed.user) authSession.setUser(refreshed.user);
  return refreshed.accessToken;
}

export async function apiClient<T>(path: string, init: RequestInit = {}, retryOnUnauthorized = true) {
  const token = authSession.accessToken();
  if (!token) {
    throw new ApiError("Vui lòng đăng nhập để thực hiện thao tác này.", 401, "UNAUTHORIZED");
  }

  try {
    return await request<T>(path, init, token);
  } catch (error) {
    const isAuthError =
      error instanceof ApiError &&
      (error.status === 401 || error.code === "AUTH_REQUIRED" || error.code === "UNAUTHORIZED");

    if (isAuthError && retryOnUnauthorized) {
      try {
        const accessToken = await refreshSession();
        return await request<T>(path, init, accessToken);
      } catch (refreshError) {
        authSession.clear();
        throw refreshError;
      }
    }
    throw error;
  }
}
