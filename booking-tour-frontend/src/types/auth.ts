import type { Permission } from "@/lib/auth/permissions";

export type UserRole = "GUEST" | "CUSTOMER" | "TOUR_GUIDE" | "TOUR_MANAGER" | "ADMIN";
export type { Permission } from "@/lib/auth/permissions";

export interface UserInfo {
  id: number;
  roleId?: number;
  fullName: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  role?: UserRole | string;
  permissions?: Permission[];
  isActive?: boolean;
  picture?: string | null;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  password: string;
  roleId?: number;
}

export interface RegisterResponse extends UserInfo {}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user?: UserInfo;
}
