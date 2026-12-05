import { apiClient, publicApiClient } from "@/lib/api/client";
import { authSession } from "@/lib/auth/session";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  UserInfo,
} from "@/types/auth";

export const authService = {
  register: (data: RegisterRequest) =>
    publicApiClient<RegisterResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: LoginRequest) =>
    publicApiClient<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getCurrentUser: () => apiClient<UserInfo>("/api/users/me"),

  // Best-effort server-side logout (revokes the refresh token); the local session is always cleared.
  async logout() {
    const refreshToken = authSession.refreshToken();
    try {
      if (refreshToken) {
        await publicApiClient<null>("/api/auth/logout", {
          method: "POST",
          body: JSON.stringify({ refreshToken }),
        });
      }
    } catch {
      // ignore — the user is logged out locally either way
    } finally {
      authSession.clear();
    }
  },

  verifyEmail: (token: string) =>
    publicApiClient<LoginResponse>(`/api/auth/verify-email?token=${encodeURIComponent(token)}`, {
      method: "GET",
    }),

  resendVerification: (email: string) =>
    publicApiClient<null>("/api/auth/resend-verification", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  // These routes already exist in the supplied frontend source. Keep them isolated here
  // until the backend API document explicitly describes their request/response contracts.
  forgotPassword: (email: string) =>
    publicApiClient<null>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  resetPassword: (token: string, newPassword: string) =>
    publicApiClient<null>("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, newPassword }),
    }),
};
