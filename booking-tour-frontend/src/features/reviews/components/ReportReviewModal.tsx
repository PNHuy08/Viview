"use client";

import { Flag, Loader2 } from "lucide-react";
import Modal from "@/components/ui/Modal";
import type { Review } from "../types/review";

interface ReportReviewModalProps {
  review: Review | null;
  reportReasonText: string;
  onReasonChange: (reason: string) => void;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (event: React.FormEvent) => void;
}

const PRESET_REPORT_REASONS = [
  "Nội dung thô tục, xúc phạm",
  "Quảng cáo / Spam trái phép",
  "Thông tin sai lệch về chuyến đi",
  "Vi phạm tiêu chuẩn cộng đồng",
];

export default function ReportReviewModal({
  review,
  reportReasonText,
  onReasonChange,
  isSubmitting,
  onClose,
  onSubmit,
}: ReportReviewModalProps) {
  if (!review) return null;

  return (
    <Modal
      open={Boolean(review)}
      title={`Báo Cáo Đánh Giá Vi Phạm #${review.id}`}
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 border border-slate-200">
          <div className="font-semibold text-slate-800 mb-1">
            {review.userName ?? "Khách hàng"} - ⭐ {review.rating}/5
          </div>
          <p className="italic text-slate-700 line-clamp-2">
            “{review.content}”
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Chọn lý do phổ biến:
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {PRESET_REPORT_REASONS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onReasonChange(preset)}
                className="text-xs px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-colors"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Lý do báo cáo chi tiết gửi Admin <span className="text-rose-500">*</span>:
          </label>
          <textarea
            rows={3}
            required
            value={reportReasonText}
            onChange={(e) => onReasonChange(e.target.value)}
            placeholder="Nhập chi tiết lý do báo cáo đánh giá vi phạm..."
            className="w-full rounded-lg border border-slate-300 p-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Hủy Bỏ
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !reportReasonText.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Đang Gửi...</span>
              </>
            ) : (
              <>
                <Flag size={14} />
                <span>Gửi Báo Cáo Cho Admin</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
