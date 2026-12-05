"use client";

import Link from "next/link";
import { AlertCircle, Building2, CheckCircle2, Edit3, Loader2, LogIn, Star } from "lucide-react";
import type { ReviewEligibility } from "@/features/reviews/types/review";

interface ReviewSectionHeaderProps {
  reviewsCount: number;
  tourId: number;
  isMounted: boolean;
  hasCurrentUser: boolean;
  isManagerOrAdmin: boolean;
  canReview?: boolean;
  eligibilityLoading: boolean;
  eligibility?: ReviewEligibility | null;
  onOpenReviewModal: () => void;
}

export function ReviewSectionHeader({
  reviewsCount,
  tourId,
  isMounted,
  hasCurrentUser,
  isManagerOrAdmin,
  canReview,
  eligibilityLoading,
  eligibility,
  onOpenReviewModal,
}: ReviewSectionHeaderProps) {
  const isAlreadyReviewed = Boolean(
    eligibility?.reason &&
      (eligibility.reason.includes("đã gửi đánh giá") ||
        eligibility.reason.includes("hoàn thành của mình rồi"))
  );

  return (
    <div className="tour-reviews-header flex items-center justify-between flex-wrap gap-4 pb-4 border-b border-slate-100">
      <div className="flex items-center gap-2">
        <Star size={22} className="text-amber-500 fill-amber-500" />
        <h2 className="tour-section-heading text-xl font-bold text-slate-900">Đánh Giá Từ Khách Hàng</h2>
        <span className="text-sm font-semibold text-slate-500">({reviewsCount} đánh giá)</span>
      </div>

      {!isMounted ? (
        <div className="h-9 w-36 bg-slate-100 animate-pulse rounded-xl" />
      ) : hasCurrentUser ? (
        isManagerOrAdmin || canReview ? (
          <button
            type="button"
            className="btn-write-review flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-sm shadow-sm transition-all"
            onClick={onOpenReviewModal}
          >
            {isManagerOrAdmin ? <Building2 size={16} /> : <Edit3 size={16} />}
            <span>{isManagerOrAdmin ? "Phản Hồi Từ Ban Quản Lý" : "Viết Đánh Giá Của Bạn"}</span>
          </button>
        ) : eligibilityLoading ? (
          <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <Loader2 size={14} className="animate-spin text-teal-600" />
            <span>Kiểm tra điều kiện...</span>
          </div>
        ) : isAlreadyReviewed ? (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
            <CheckCircle2 size={14} className="text-emerald-600" />
            <span>Đã gửi đánh giá</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
            <AlertCircle size={14} />
            <span>Chưa đủ điều kiện đánh giá</span>
          </div>
        )
      ) : (
        <Link
          href={`/login?redirect=/tours/${tourId}#reviews`}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-sm transition-all text-decoration-none"
        >
          <LogIn size={15} />
          <span>Đăng nhập để đánh giá</span>
        </Link>
      )}
    </div>
  );
}
