import { apiClient } from "@/lib/api/client";
import type { LoginResponse } from "@/types/auth";
import type {
  AccountProfile,
  ChangeEmailRequest,
  ChangePasswordRequest,
  PasswordCodeSentResponse,
  UpdateProfileRequest,
} from "../types/account";

export const accountService = {
  me: () => apiClient<AccountProfile>("/api/users/me"),

  updateProfile: (data: UpdateProfileRequest) =>
    apiClient<AccountProfile>("/api/users/me", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  uploadPicture: (file: File) => {
    const body = new FormData();
    body.append("file", file);
    return apiClient<AccountProfile>("/api/users/me/picture", { method: "PUT", body });
  },

  changeEmail: (data: ChangeEmailRequest) =>
    apiClient<LoginResponse>("/api/users/me/email", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  sendPasswordCode: () =>
    apiClient<PasswordCodeSentResponse>("/api/users/me/password/verification-code", {
      method: "POST",
    }),

  changePassword: (data: ChangePasswordRequest) =>
    apiClient<null>("/api/users/me/password", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};
