"use client";

import { Building2, CheckCircle, MessageSquare, Star } from "lucide-react";
import type { Review } from "@/features/reviews/types/review";
import { getAvatarBg, getInitials, formatDate } from "./utils";
import { ReviewReplies } from "./ReviewReplies";

interface ReviewItemProps {
  review: Review;
  isMounted: boolean;
  isManagerOrAdmin: boolean;
  onReply: (review: Review) => void;
}

export function ReviewItem({ review, isMounted, isManagerOrAdmin, onReply }: ReviewItemProps) {
  const isManagerComment = review.userRole === "TOUR_MANAGER" || review.userRole === "ADMIN";

  return (
    <div className="review-row-card p-4 rounded-xl border border-slate-100 bg-white shadow-sm space-y-2.5">
      <div className="review-top-meta flex items-center justify-between flex-wrap gap-2">
        <div className="review-user-info flex items-center gap-3">
          <div className={`review-avatar ${getAvatarBg(review.userName)}`}>
            {getInitials(review.userName)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="review-user-name font-bold text-slate-800 text-sm">
                {review.userName ?? "Khách hàng"}
              </h4>

              {isManagerComment ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-full">
                  <Building2 size={11} /> Quản lý Tour
                </span>
              ) : review.bookingId ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  <CheckCircle size={11} /> Đã hoàn thành tour
                </span>
              ) : null}
            </div>

            <span className="review-departure-date text-xs text-slate-400">
              {review.createdAt ? `Đăng ngày ${formatDate(review.createdAt)}` : "Đánh giá gần đây"}
            </span>
          </div>
        </div>

        <div className="review-stars-box flex items-center gap-1" aria-label={`${review.rating} sao`}>
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={15}
              className={i < review.rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}
            />
          ))}
          <span className="text-xs font-bold text-amber-600 ml-1">{review.rating.toFixed(1)}</span>
        </div>
      </div>

      <p className="review-comment-text text-sm text-slate-700 leading-relaxed pl-11">{review.content}</p>

      {isMounted && isManagerOrAdmin && !isManagerComment && (
        <div className="pl-11 pt-1">
          <button
            type="button"
            onClick={() => onReply(review)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800 hover:bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200 transition-colors"
          >
            <MessageSquare size={13} />
            <span>Phản hồi bình luận này</span>
          </button>
        </div>
      )}

      {review.replies && <ReviewReplies replies={review.replies} />}
    </div>
  );
}
