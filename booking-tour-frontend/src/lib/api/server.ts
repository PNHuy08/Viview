import { env } from "@/lib/config/env";
import { ApiError, type ApiResponse } from "@/types/api";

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

export async function serverGet<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
      next: { revalidate: 60 },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Fetch network error";
    throw new ApiError(
      `Không thể kết nối đến backend server (${msg}).`,
      503,
      "SERVICE_UNAVAILABLE",
    );
  }

  const payload: unknown = await response.json().catch(() => null);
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
