import type { LoginResponse, UserInfo } from "@/types/auth";
import {
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
  type Permission,
} from "@/lib/auth/permissions";
const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";
const USER_KEY = "user";

// const _setItem = localStorage.setItem.bind(localStorage);
// localStorage.setItem = (key: string, value: string) => {
//   if (key === USER_KEY) {
//     console.log(">>>GHI USER_KEY:", value);
//     console.trace();            // in ra hàm nào đang gọi
//   }
//   _setItem(key, value);
// };

function normalizeUser(user: UserInfo): UserInfo {
  return {
    ...user,
    permissions: Array.isArray(user.permissions)
      ? user.permissions.filter((permission) => typeof permission === "string")
      : [],
  };
}

function dispatchAuthChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth-changed"));
  }
}

export const authSession = {
  accessToken() {
    return typeof window === "undefined" ? null : localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  refreshToken() {
    return typeof window === "undefined" ? null : localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  saveTokens(accessToken: string, refreshToken: string) {
    if (typeof window === "undefined") return;
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    dispatchAuthChanged();
  },

  save(data: LoginResponse) {
    if (typeof window === "undefined") return;
    this.saveTokens(data.accessToken, data.refreshToken);
    if (data.user) {
      localStorage.setItem(USER_KEY, JSON.stringify(normalizeUser(data.user)));
    }
    dispatchAuthChanged();
  },

  setUser(user: UserInfo) {
    if (typeof window === "undefined") return;
    // Profile responses (`/api/users/me`) carry no permissions; only login/refresh do. Keep the
    // permissions already stored for the same account instead of wiping them to [].
    const current = this.user();
    const next =
      user.permissions === undefined && current?.id === user.id
        ? { ...user, permissions: current.permissions }
        : user;
    localStorage.setItem(USER_KEY, JSON.stringify(normalizeUser(next)));
    dispatchAuthChanged();
  },

  user(): UserInfo | null {
    if (typeof window === "undefined") return null;
    try {
      const user = JSON.parse(localStorage.getItem(USER_KEY) ?? "null") as UserInfo | null;
      return user ? normalizeUser(user) : null;
    } catch {
      return null;
    }
  },

  clear() {
    if (typeof window === "undefined") return;
    [ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY].forEach((key) => localStorage.removeItem(key));
    dispatchAuthChanged();
  },

  isAuthenticated() {
    return Boolean(this.accessToken());
  },

  hasPermission(permission: Permission) {
    return hasPermission(this.user()?.permissions, permission);
  },

  hasAnyPermission(requiredPermissions: readonly Permission[]) {
    return hasAnyPermission(this.user()?.permissions, requiredPermissions);
  },

  hasAllPermissions(requiredPermissions: readonly Permission[]) {
    return hasAllPermissions(this.user()?.permissions, requiredPermissions);
  },
};
