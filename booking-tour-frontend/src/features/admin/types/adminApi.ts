export type AdminApiRoleName = "ADMIN" | "CUSTOMER" | "TOUR_GUIDE" | "TOUR_MANAGER";

export interface AdminApiUser {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  address: string | null;
  role: AdminApiRoleName;
  active: boolean;
  createdAt: string;
}

export interface AdminApiRole {
  id: number;
  name: AdminApiRoleName;
}

export interface AdminApiPermission {
  id: number;
  name: string;
  description: string | null;
}

export interface CreateAdminUserRequest {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
  role: AdminApiRoleName;
}

export interface UpdateAdminUserRequest {
  fullName: string;
  email: string;
  password?: string;
  phone?: string;
  address?: string;
  role: AdminApiRoleName;
}

export interface UpdateAdminUserActiveRequest {
  active: boolean;
}

export interface UpdateRolePermissionsRequest {
  permissionIds: number[];
}
