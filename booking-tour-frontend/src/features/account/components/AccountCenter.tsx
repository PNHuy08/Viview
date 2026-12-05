"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ChevronRight, Home } from "lucide-react";
import { bookingService } from "@/features/bookings/services/bookingService";
import { authSession } from "@/lib/auth/session";
import { getErrorMessage } from "@/lib/utils/error";
import { accountService } from "../services/accountService";
import type { AccountProfile } from "../types/account";
import { isStaffRole } from "../utils/roleBadge";
import ChangePasswordDialog from "./ChangePasswordDialog";
import PersonalInfoForm from "./PersonalInfoForm";
import ProfileSummaryCard from "./ProfileSummaryCard";

export default function AccountCenter() {
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [tripCount, setTripCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [passwordOpen, setPasswordOpen] = useState(false);
  const closePassword = useCallback(() => setPasswordOpen(false), []);

  useEffect(() => {
    let cancelled = false;
    accountService.me()
      .then((data) => {
        if (cancelled) return;
        setProfile(data);
        authSession.setUser(data);
        if (!isStaffRole(data.role)) {
          bookingService.mine()
            .then((bookings) => {
              if (!cancelled) setTripCount(bookings.length);
            })
            .catch(() => {}); // trip count is optional → row stays hidden
        }
      })
      .catch((requestError: unknown) => {
        if (!cancelled) setError(getErrorMessage(requestError, "Không thể tải hồ sơ"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <div className="skeleton">Đang tải tài khoản...</div>;
  if (!profile) return <div className="error">{error || "Không tìm thấy thông tin tài khoản."}</div>;

  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-sm text-slate-500">
        <Link href="/" className="flex items-center gap-1.5 text-slate-500 no-underline">
          <Home size={15} /> Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-semibold text-slate-900">Hồ sơ cá nhân</span>
      </nav>
      <h1 className="m-0 text-3xl font-black text-slate-900">Hồ Sơ &amp; Cài Đặt Tài Khoản</h1>
      <p className="mb-8 mt-2 text-slate-500">Quản lý thông tin cá nhân và bảo mật tài khoản của bạn</p>

      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <ProfileSummaryCard
          profile={profile}
          tripCount={tripCount}
          onProfileChange={setProfile}
          onOpenChangePassword={() => setPasswordOpen(true)}
        />
        <PersonalInfoForm profile={profile} onProfileChange={setProfile} />
      </div>

      {passwordOpen && <ChangePasswordDialog open email={profile.email} onClose={closePassword} />}
    </div>
  );
}
