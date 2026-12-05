import type { UserRole } from "@/types/auth";

export type Gender = "MALE" | "FEMALE" | "OTHER";

/** Mirrors backend `AccountInfoResponse`. `verified` = the account is active (email confirmed). */
export interface AccountProfile {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  dateOfBirth: string | null; // "yyyy-MM-dd"
  gender: Gender | null;
  personalId: string | null;
  address: string | null;
  picture: string | null;
  role: UserRole;
  verified: boolean;
}

/** Mirrors backend `UpdateAccountRequest` — email and picture are changed through their own endpoints. */
export interface UpdateProfileRequest {
  fullName: string;
  phone: string;
  dateOfBirth?: string | null;
  gender?: Gender | null;
  personalId?: string | null;
  address?: string | null;
}

export interface ChangeEmailRequest {
  email: string;
  password: string;
}

export interface ChangePasswordRequest {
  verificationCode: string;
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface PasswordCodeSentResponse {
  expiresInSeconds: number;
  resendAfterSeconds: number;
}
