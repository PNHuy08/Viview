"use client";

import { useState, type FormEvent } from "react";
import Modal from "@/components/ui/Modal";
import { getErrorMessage } from "@/lib/utils/error";

interface ConfirmPasswordDialogProps {
  open: boolean;
  email: string; // the new email being confirmed
  onConfirm: (password: string) => Promise<void>; // throws on failure
  onClose: () => void;
}

export default function ConfirmPasswordDialog({ open, email, onConfirm, onClose }: ConfirmPasswordDialogProps) {
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await onConfirm(password);
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Không thể đổi email"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} title="Xác nhận đổi email" onClose={onClose}>
      <form className="grid gap-4" onSubmit={handleSubmit}>
        <p className="m-0 text-sm text-slate-600">
          Nhập mật khẩu hiện tại để đổi email đăng nhập sang <strong>{email}</strong>.
        </p>
        {error && <p role="alert" className="error text-sm">{error}</p>}
        <label className="field">
          <span>Mật khẩu hiện tại</span>
          <input
            className="input"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn btn-outline" onClick={onClose}>Huỷ</button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Đang xác nhận..." : "Xác nhận"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
