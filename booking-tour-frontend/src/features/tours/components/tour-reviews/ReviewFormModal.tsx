"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, Loader2, MessageSquare, Star, X } from "lucide-react";
import type { Review } from "@/features/reviews/types/review";

interface ReviewFormModalProps {
  tourId: number;
  replyingToReview: Review | null;
  isManagerOrAdmin: boolean;
  eligibleBookingId?: number;
  submitting: boolean;
  errorMessage: string;
  newAuthor: string;
  newRating: number;
  newContent: string;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
  onAuthorChange: (value: string) => void;
  onRatingChange: (rating: number) => void;
  onContentChange: (value: string) => void;
}

export function ReviewFormModal({
  tourId,
  replyingToReview,
  isManagerOrAdmin,
  eligibleBookingId,
  submitting,
  errorMessage,
  newAuthor,
  newRating,
  newContent,
  onClose,
  onSubmit,
  onAuthorChange,
  onRatingChange,
  onContentChange,
}: ReviewFormModalProps) {
  return (
    <div className="lightbox-backdrop fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4" onClick={() => !submitting && onClose()}>
      <div className="review-modal-box bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden" onClick={(event) => event.stopPropagation()}>
        <div className="review-modal-head flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <MessageSquare size={18} className="text-teal-600" />
            <h3 className="font-bold text-base text-slate-900">
              {replyingToReview
                ? `Phản hồi bình luận của ${replyingToReview.userName || "khách hàng"}`
                : isManagerOrAdmin
                  ? "Gửi phản hồi từ Ban Quản Lý"
                  : `Đánh giá chuyến đi (Mã đơn #${eligibleBookingId})`}
            </h3>
          </div>
          <button
            type="button"
            className="lightbox-close-btn p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            disabled={submitting}
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-5 space-y-4">
          {replyingToReview && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1 text-slate-600">
              <div className="font-bold text-slate-800">
                Bình luận của {replyingToReview.userName || "khách hàng"}:
              </div>
              <div className="italic text-slate-600 line-clamp-2">
                &ldquo;{replyingToReview.content}&rdquo;
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
              {errorMessage.includes("đăng nhập") && (
                <Link href={`/login?redirect=/tours/${tourId}#reviews`} className="text-xs font-bold text-teal-700 underline shrink-0 hover:text-teal-900">
                  Đăng nhập lại →
                </Link>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Người đăng</label>
            <input
              type="text"
              required
              placeholder="Họ và tên"
              className="input w-full p-2.5 border border-slate-200 rounded-xl text-sm"
              value={newAuthor}
              disabled={submitting}
              onChange={(event) => onAuthorChange(event.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Đánh giá số sao</label>
            <div className="flex gap-2 items-center">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  type="button"
                  key={rating}
                  disabled={submitting}
                  onClick={() => onRatingChange(rating)}
                  className="p-1 cursor-pointer focus:outline-none"
                >
                  <Star
                    size={24}
                    className={rating <= newRating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-300"}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-bold text-amber-600">{newRating}/5 sao</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Nội dung đánh giá & trải nghiệm</label>
            <textarea
              required
              rows={4}
              placeholder={
                isManagerOrAdmin
                  ? "Nhập nội dung phản hồi, tiếp nhận ý kiến hoặc hỗ trợ du khách..."
                  : "Chia sẻ trải nghiệm thực tế về chuyến đi, hướng dẫn viên, phương tiện di chuyển, lịch trình..."
              }
              className="textarea w-full p-2.5 border border-slate-200 rounded-xl text-sm"
              value={newContent}
              disabled={submitting}
              onChange={(event) => onContentChange(event.target.value)}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              className="btn btn-outline px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold hover:bg-slate-50"
              disabled={submitting}
              onClick={onClose}
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="btn btn-primary px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-bold shadow-sm"
              disabled={submitting}
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="animate-spin" size={16} />
                  Đang gửi...
                </span>
              ) : (
                "Gửi đánh giá"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
