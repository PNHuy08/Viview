"use client";

import Link from "next/link";
import { useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { Camera, CheckCircle2, KeyRound, LogOut, Shield, Ticket } from "lucide-react";
import UserAvatar from "@/components/ui/UserAvatar";
import { authService } from "@/features/auth/services/authService";
import { authSession } from "@/lib/auth/session";
import { getErrorMessage } from "@/lib/utils/error";
import { accountService } from "../services/accountService";
import type { AccountProfile } from "../types/account";
import { getRoleBadge, isStaffRole, type RoleBadgeTone } from "../utils/roleBadge";

const MAX_PICTURE_BYTES = 2 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png"];

const BADGE_STYLES: Record<RoleBadgeTone, string> = {
  verified: "bg-teal-100 text-teal-700",
  admin: "bg-red-100 text-red-600",
  staff: "bg-indigo-100 text-indigo-700",
};

interface ProfileSummaryCardProps {
  profile: AccountProfile;
  tripCount: number | null; // null = not loaded / failed → row hidden
  onProfileChange: (profile: AccountProfile) => void;
  onOpenChangePassword: () => void;
}

export default function ProfileSummaryCard({ profile, tripCount, onProfileChange, onOpenChangePassword }: ProfileSummaryCardProps) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const staff = isStaffRole(profile.role);
  const badge = getRoleBadge(profile.role, profile.verified);

  async function onFileSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow re-selecting the same file
    if (!file) return;
    setError("");
    if (!ACCEPTED_TYPES.includes(file.type) || file.size > MAX_PICTURE_BYTES) {
      setError("Ảnh phải là JPG hoặc PNG và không quá 2 MB.");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    setUploading(true);
    try {
      const updated = await accountService.uploadPicture(file);
      onProfileChange(updated);
      authSession.setUser(updated); // header avatar updates via "auth-changed"
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Không thể cập nhật ảnh đại diện"));
    } finally {
      URL.revokeObjectURL(url);
      setPreview(null);
      setUploading(false);
    }
  }

  async function logout() {
    await authService.logout();
    router.replace("/login");
    router.refresh();
  }

  return (
    <aside className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm lg:sticky lg:top-24 lg:self-start">
      <div className="relative mx-auto w-fit">
        <UserAvatar name={profile.fullName} picture={preview ?? profile.picture} size={128} className="ring-4 ring-teal-100" />
        <button
          type="button"
          aria-label="Đổi ảnh đại diện"
          disabled={uploading}
          onClick={() => fileInput.current?.click()}
          className="absolute bottom-1 right-1 grid h-9 w-9 place-items-center rounded-full bg-teal-700 text-white ring-4 ring-white disabled:opacity-60"
        >
          <Camera size={16} />
        </button>
        <input ref={fileInput} type="file" accept="image/jpeg,image/png" className="hidden" onChange={onFileSelected} />
      </div>
      {error && <p role="alert" className="error mt-3 text-left text-sm">{error}</p>}

      <h2 className="mb-0 mt-4 text-xl font-extrabold text-slate-900">{profile.fullName}</h2>
      {badge && (
        <span className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold uppercase ${BADGE_STYLES[badge.tone]}`}>
          {badge.tone === "verified" ? <CheckCircle2 size={13} /> : <Shield size={13} />}
          {badge.label}
        </span>
      )}

      {!staff && tripCount !== null && (
        <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-100 px-4 py-3 text-sm">
          <span className="text-slate-500">Chuyến đi đã đặt:</span>
          <strong className="text-teal-700">{tripCount} chuyến</strong>
        </div>
      )}

      <div className="mt-5 grid gap-2.5">
        {!staff && (
          <Link href="/bookings" className="flex w-full items-center justify-center gap-2 rounded-lg border border-teal-700 bg-white px-4 py-2.5 text-sm font-bold text-teal-700">
            <Ticket size={16} /> Xem Tour Của Tôi
          </Link>
        )}
        <button type="button" onClick={onOpenChangePassword} className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-800">
          <KeyRound size={16} /> Đổi Mật Khẩu
        </button>
        <button type="button" onClick={logout} className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500 bg-white px-4 py-2.5 text-sm font-bold text-red-500">
          <LogOut size={16} /> Đăng Xuất
        </button>
      </div>
    </aside>
  );
}
