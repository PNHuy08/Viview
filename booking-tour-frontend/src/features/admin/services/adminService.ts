import { apiClient } from "@/lib/api/client";
import type {
  AdminApiPermission,
  AdminApiRole,
  AdminApiUser,
  CreateAdminUserRequest,
  UpdateAdminUserActiveRequest,
  UpdateAdminUserRequest,
  UpdateRolePermissionsRequest,
} from "../types/adminApi";

export const adminService = {
  getUsers: () => apiClient<AdminApiUser[]>("/api/admin/users"),
  getUser: (id: number) => apiClient<AdminApiUser>(`/api/admin/users/${id}`),
  createUser: (request: CreateAdminUserRequest) =>
    apiClient<AdminApiUser>("/api/admin/users", {
      method: "POST",
      body: JSON.stringify(request),
    }),
  updateUser: (id: number, request: UpdateAdminUserRequest) =>
    apiClient<AdminApiUser>(`/api/admin/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(request),
    }),
  updateUserActive: (id: number, request: UpdateAdminUserActiveRequest) =>
    apiClient<AdminApiUser>(`/api/admin/users/${id}/active`, {
      method: "PUT",
      body: JSON.stringify(request),
    }),
  getRoles: () => apiClient<AdminApiRole[]>("/api/admin/roles"),
  getRolePermissions: (roleId: number) =>
    apiClient<AdminApiPermission[]>(`/api/admin/roles/${roleId}/permissions`),
  updateRolePermissions: (roleId: number, request: UpdateRolePermissionsRequest) =>
    apiClient<AdminApiPermission[]>(`/api/admin/roles/${roleId}/permissions`, {
      method: "PUT",
      body: JSON.stringify(request),
    }),
};
