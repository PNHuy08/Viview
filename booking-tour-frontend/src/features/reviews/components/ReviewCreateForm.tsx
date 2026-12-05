"use client";

import { FormEvent, useState } from "react";
import { Star } from "lucide-react";
import { authSession } from "@/lib/auth/session";
import { getErrorMessage } from "@/lib/utils/error";
import { reviewService } from "../services/reviewService";

export default function ReviewCreateForm({ tourId, bookingId }: { tourId: number; bookingId?: number }) {
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!authSession.isAuthenticated()) {
      setError("Vui lòng đăng nhập trước khi gửi đánh giá.");
      return;
    }
    if (!bookingId) {
      setError("Cần bookingId của booking đã hoàn thành để backend xác thực quyền đánh giá.");
      return;
    }
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await reviewService.create({ bookingId, tourId, rating, content: content.trim() });
      setContent("");
      setSuccess("Đánh giá đã được gửi. Tải lại trang để xem dữ liệu backend mới nhất.");
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Không thể gửi đánh giá"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="m-0 text-xl font-black text-slate-900">Viết đánh giá</h2>
      <p className="mt-2 text-sm leading-6 text-slate-500">Backend quyết định booking có đủ điều kiện review hay không.</p>
      {error && <div className="error mt-4">{error}</div>}
      {success && <div className="success mt-4">{success}</div>}
      <div className="mt-5">
        <span className="text-sm font-bold text-slate-600">Số sao</span>
        <div className="mt-2 flex gap-1" role="radiogroup" aria-label="Số sao đánh giá">
          {[1, 2, 3, 4, 5].map((value) => (
            <button key={value} type="button" aria-label={`${value} sao`} onClick={() => setRating(value)} className={`grid h-10 w-10 place-items-center rounded-xl border ${value <= rating ? "border-amber-200 bg-amber-50 text-amber-500" : "border-slate-200 text-slate-300"}`}>
              <Star size={18} fill={value <= rating ? "currentColor" : "none"} />
            </button>
          ))}
        </div>
      </div>
      <label className="field mt-5"><span>Nội dung</span><textarea className="textarea min-h-32" value={content} onChange={(event) => setContent(event.target.value)} maxLength={1500} required placeholder="Chia sẻ trải nghiệm của bạn..." /></label>
      <button className="btn btn-primary mt-5" disabled={saving}>{saving ? "Đang gửi..." : "Gửi đánh giá"}</button>
      <p className="api-note mt-4">Request body POST /api/reviews chưa được API Documentation mô tả chi tiết; payload hiện được cô lập trong feature reviews để thay đổi khi backend chốt DTO.</p>
    </form>
  );
}
