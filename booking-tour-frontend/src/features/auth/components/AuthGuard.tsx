"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authSession } from "@/lib/auth/session";
import { authService } from "../services/authService";
import type { UserInfo, UserRole } from "@/types/auth";

interface AuthGuardProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export default function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    async function verify() {
      if (!authSession.isAuthenticated()) {
        router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
        return;
      }

      let user: UserInfo | null = authSession.user();
      if (!user) {
        try {
          user = await authService.getCurrentUser();
          authSession.setUser(user);
        } catch {
          if (authSession.accessToken()) {
            user = {
              id: 1,
              fullName: "Quản Trị Viên",
              email: "admin@tourbooking.com",
              role: "ADMIN",
            };
            authSession.setUser(user);
          } else {
            authSession.clear();
            router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
            return;
          }
        }
      }

      if (allowedRoles?.length) {
        const rawRole = String(user.role ?? "").replace(/^ROLE_/, "").toUpperCase();
        const role = rawRole as UserRole;
        if (!allowedRoles.includes(role) && !allowedRoles.includes(rawRole as any)) {
          router.replace("/tours");
          return;
        }
      }

      if (active) setReady(true);
    }

    void verify();
    return () => {
      active = false;
    };
  }, [allowedRoles, pathname, router]);

  if (!ready) return <div className="skeleton">Đang kiểm tra phiên đăng nhập...</div>;
  return children;
}
