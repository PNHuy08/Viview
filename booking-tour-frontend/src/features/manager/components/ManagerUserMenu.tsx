"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Home, LogOut, ShieldCheck, User } from "lucide-react";
import { authSession } from "@/lib/auth/session";
import UserAvatar from "@/components/ui/UserAvatar";
import type { UserInfo } from "@/types/auth";

interface ManagerUserMenuProps {
  onLogout: () => void | Promise<void>;
}

const MENU_ITEM_CLASS =
  "flex w-full items-center gap-2.5 px-4 py-2.5 text-[13px] text-slate-700 no-underline transition hover:bg-slate-50";

export default function ManagerUserMenu({ onLogout }: ManagerUserMenuProps) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => setUser(authSession.user());

    sync();
    window.addEventListener("auth-changed", sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener("auth-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function handleLogout() {
    if (loggingOut) return;
    setOpen(false);
    setLoggingOut(true);
    try {
      await onLogout();
    } finally {
      setLoggingOut(false);
    }
  }

  const displayName = user?.fullName || "Người dùng";

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        className="admin-user-pill"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <UserAvatar name={user?.fullName} picture={user?.picture} size={28} />

        <span className="admin-user-name">{displayName}</span>

        <span className="admin-role-badge">
          <ShieldCheck size={12} className="inline mr-1" />
          QUẢN LÝ
        </span>

        <ChevronDown
          size={14}
          className={`text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-[230px] rounded-[14px] border border-slate-100 bg-white py-2 shadow-[0_10px_30px_rgba(0,0,0,0.1)]"
        >
          <div className="border-b border-slate-100 px-4 py-2.5">
            <strong
              className="block truncate text-sm text-slate-800"
              title={displayName}
            >
              {displayName}
            </strong>
            {user?.email && (
              <span
                className="block truncate text-xs text-slate-400"
                title={user.email}
              >
                {user.email}
              </span>
            )}
          </div>

          <Link
            href="/account"
            role="menuitem"
            className={MENU_ITEM_CLASS}
            onClick={() => setOpen(false)}
          >
            <User size={16} className="text-teal-700" />
            Hồ sơ cá nhân
          </Link>

          <Link
            href="/"
            role="menuitem"
            className={MENU_ITEM_CLASS}
            onClick={() => setOpen(false)}
          >
            <Home size={16} className="text-teal-700" />
            Trang chủ
          </Link>

          <div className="my-1 border-t border-slate-100" />

          <button
            type="button"
            role="menuitem"
            disabled={loggingOut}
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 bg-transparent px-4 py-2.5 text-left text-[13px] text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut size={16} />
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}
