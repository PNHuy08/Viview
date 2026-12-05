"use client";

import { Loader2, MessageSquare } from "lucide-react";
import type { Review } from "@/features/reviews/types/review";
import { ReviewItem } from "./ReviewItem";

interface ReviewListProps {
  reviews: Review[];
  loading: boolean;
  isMounted: boolean;
  isManagerOrAdmin: boolean;
  onReply: (review: Review) => void;
}

export function ReviewList({ reviews, loading, isMounted, isManagerOrAdmin, onReply }: ReviewListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center p-8 text-slate-500 gap-2">
        <Loader2 className="animate-spin" size={20} />
        <span>Đang tải đánh giá từ hệ thống...</span>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-100 mt-4">
        <MessageSquare className="mx-auto text-slate-300 mb-2" size={32} />
        <p className="font-semibold text-slate-700">Chưa có đánh giá nào cho tour này</p>
        <p className="text-xs text-slate-400 mt-1">
          Chỉ những khách hàng đã hoàn thành chuyến đi mới có thể chia sẻ trải nghiệm thực tế.
        </p>
      </div>
    );
  }

  return (
    <div className="reviews-list-container mt-4 space-y-4">
      {reviews.map((review) => (
        <ReviewItem
          key={review.id}
          review={review}
          isMounted={isMounted}
          isManagerOrAdmin={isManagerOrAdmin}
          onReply={onReply}
        />
      ))}
    </div>
  );
}
