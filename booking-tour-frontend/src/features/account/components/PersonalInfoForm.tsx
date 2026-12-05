"use client";

import { useCallback, useState, type ChangeEvent, type FormEvent } from "react";
import { IdCard, Save } from "lucide-react";
import { authSession } from "@/lib/auth/session";
import { getErrorMessage } from "@/lib/utils/error";
import { accountService } from "../services/accountService";
import type { AccountProfile, Gender } from "../types/account";
import ConfirmPasswordDialog from "./ConfirmPasswordDialog";

interface PersonalInfoFormProps {
  profile: AccountProfile;
  onProfileChange: (profile: AccountProfile) => void;
}

interface FormState {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: Gender | "";
  personalId: string;
  address: string;
}

const GENDERS: { value: Gender; label: string }[] = [
  { value: "MALE", label: "Nam" },
  { value: "FEMALE", label: "Nữ" },
  { value: "OTHER", label: "Khác" },
];

function toForm(profile: AccountProfile): FormState {
  return {
    fullName: profile.fullName,
    email: profile.email,
    phone: profile.phone ?? "",
    dateOfBirth: profile.dateOfBirth ?? "",
    gender: profile.gender ?? "",
    personalId: profile.personalId ?? "",
    address: profile.address ?? "",
  };
}

export default function PersonalInfoForm({ profile, onProfileChange }: PersonalInfoFormProps) {
  const [form, setForm] = useState<FormState>(() => toForm(profile));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  const bind = (field: keyof FormState) => ({
    value: form[field],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((current) => ({ ...current, [field]: event.target.value })),
  });

  function applyProfile(updated: AccountProfile) {
    onProfileChange(updated);
    authSession.setUser(updated);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const updated = await accountService.updateProfile({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        dateOfBirth: form.dateOfBirth || null,
        gender: form.gender || null,
        personalId: form.personalId.trim() || null,
        address: form.address.trim() || null,
      });
      applyProfile(updated);
      const email = form.email.trim();
      if (email.toLowerCase() !== updated.email.toLowerCase()) setPendingEmail(email);
      else setSuccess("Thông tin cá nhân đã được cập nhật.");
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Không thể cập nhật hồ sơ"));
    } finally {
      setSaving(false);
    }
  }

  async function confirmEmailChange(password: string) {
    const session = await accountService.changeEmail({ email: pendingEmail ?? "", password });
    authSession.save(session); // new tokens: the old ones were tied to the old email
    applyProfile(await accountService.me());
    setPendingEmail(null);
    setSuccess("Thông tin cá nhân và email đã được cập nhật.");
  }

  const cancelEmailChange = useCallback(() => {
    setPendingEmail(null);
    setForm((current) => ({ ...current, email: profile.email }));
    setSuccess("Thông tin cá nhân đã được cập nhật. Email chưa được thay đổi.");
  }, [profile.email]);

  const [yesterday] = useState(() => new Date(Date.now() - 86_400_000).toISOString().slice(0, 10));

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <h2 className="m-0 flex items-center gap-2 text-xl font-extrabold text-slate-900">
          <IdCard size={22} className="text-teal-700" /> Thông Tin Cá Nhân
        </h2>
        {profile.verified && (
          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-extrabold text-green-700">ĐÃ XÁC MINH</span>
        )}
      </div>

      {error && <div role="alert" className="error mt-5">{error}</div>}
      {success && <div role="status" className="success mt-5">{success}</div>}

      <form className="mt-5 grid gap-5" onSubmit={handleSubmit}>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="field">
            <span>Họ và tên <b className="text-red-500">*</b></span>
            <input className="input" required maxLength={255} {...bind("fullName")} />
          </label>
          <label className="field">
            <span>Địa chỉ Email <b className="text-red-500">*</b></span>
            <input className="input" type="email" required maxLength={255} {...bind("email")} />
          </label>
          <label className="field">
            <span>Số điện thoại <b className="text-red-500">*</b></span>
            <input
              className="input"
              type="tel"
              required
              pattern="\+?[0-9 ]{9,20}"
              title="9–20 chữ số, có thể bắt đầu bằng +"
              {...bind("phone")}
            />
          </label>
          <label className="field">
            <span>Ngày sinh</span>
            <input className="input" type="date" max={yesterday} {...bind("dateOfBirth")} />
          </label>
          <label className="field">
            <span>Giới tính</span>
            <select className="input" {...bind("gender")}>
              <option value="">Chưa chọn</option>
              {GENDERS.map((g) => (
                <option key={g.value} value={g.value}>{g.label}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Số CCCD / Hộ chiếu</span>
            <input
              className="input"
              pattern="[A-Za-z0-9]{6,20}"
              title="6–20 ký tự chữ hoặc số"
              {...bind("personalId")}
            />
          </label>
        </div>
        <label className="field">
          <span>Địa chỉ liên hệ</span>
          <input className="input" maxLength={255} {...bind("address")} />
        </label>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setForm(toForm(profile));
              setError("");
              setSuccess("");
            }}
          >
            Khôi Phục
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} /> {saving ? "Đang lưu..." : "Lưu Thay Đổi"}
          </button>
        </div>
      </form>

      {pendingEmail && (
        <ConfirmPasswordDialog open email={pendingEmail} onConfirm={confirmEmailChange} onClose={cancelEmailChange} />
      )}
    </section>
  );
}
