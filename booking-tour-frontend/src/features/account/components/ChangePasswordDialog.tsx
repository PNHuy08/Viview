"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Modal from "@/components/ui/Modal";
import { authSession } from "@/lib/auth/session";
import { getErrorMessage } from "@/lib/utils/error";
import { accountService } from "../services/accountService";

interface ChangePasswordDialogProps {
  open: boolean;
  email: string; // shown masked, where the code was sent
  onClose: () => void;
}

const EMPTY_FORM = { verificationCode: "", currentPassword: "", newPassword: "", confirmNewPassword: "" };

function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  return domain ? `${name.slice(0, 2)}***@${domain}` : email;
}

export default function ChangePasswordDialog({ open, email, onClose }: ChangePasswordDialogProps) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY_FORM);
  const [codeSent, setCodeSent] = useState(false);
  const [expiresInMinutes, setExpiresInMinutes] = useState(10);
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const bind = (field: keyof typeof EMPTY_FORM) => ({
    value: form[field],
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      setForm((current) => ({ ...current, [field]: event.target.value })),
  });

  async function sendCode() {
    setError("");
    setSending(true);
    try {
      const result = await accountService.sendPasswordCode();
      setCodeSent(true);
      setExpiresInMinutes(Math.round(result.expiresInSeconds / 60));
      setCooldown(result.resendAfterSeconds);
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Không thể gửi mã xác minh"));
    } finally {
      setSending(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (form.newPassword !== form.confirmNewPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }
    setSubmitting(true);
    try {
      await accountService.changePassword(form);
      authSession.clear(); // the backend revoked the refresh token → log in again
      router.replace("/login?reason=password-changed");
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Không thể đổi mật khẩu"));
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} title="Đổi mật khẩu" onClose={onClose}>
      <form className="grid gap-4" onSubmit={handleSubmit}>
        {error && <p role="alert" className="error text-sm">{error}</p>}

        <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
          {codeSent ? (
            <p className="m-0 mb-2">
              Mã xác minh đã được gửi tới <strong>{maskEmail(email)}</strong> (hiệu lực {expiresInMinutes} phút).
            </p>
          ) : (
            <p className="m-0 mb-2">
              Chúng tôi sẽ gửi mã xác minh 6 số tới <strong>{maskEmail(email)}</strong>.
            </p>
          )}
          <button type="button" className="btn btn-outline" onClick={sendCode} disabled={sending || cooldown > 0}>
            {sending ? "Đang gửi..." : cooldown > 0 ? `Gửi lại mã (${cooldown}s)` : codeSent ? "Gửi lại mã" : "Gửi mã xác minh"}
          </button>
        </div>

        <label className="field">
          <span>Mã xác minh</span>
          <input
            className="input"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            pattern="\d{6}"
            maxLength={6}
            title="Mã gồm 6 chữ số"
            {...bind("verificationCode")}
          />
        </label>
        <label className="field">
          <span>Mật khẩu hiện tại</span>
          <input className="input" type="password" autoComplete="current-password" required {...bind("currentPassword")} />
        </label>
        <label className="field">
          <span>Mật khẩu mới</span>
          <input
            className="input"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={255}
            {...bind("newPassword")}
          />
        </label>
        <label className="field">
          <span>Xác nhận mật khẩu mới</span>
          <input
            className="input"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={255}
            {...bind("confirmNewPassword")}
          />
        </label>

        <div className="flex justify-end gap-2">
          <button type="button" className="btn btn-outline" onClick={onClose}>Huỷ</button>
          <button type="submit" className="btn btn-primary" disabled={!codeSent || submitting}>
            {submitting ? "Đang đổi..." : "Đổi mật khẩu"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
