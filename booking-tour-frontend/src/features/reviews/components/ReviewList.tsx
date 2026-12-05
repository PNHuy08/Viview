import { Star } from "lucide-react";
import type { Review } from "../types/review";

function formatDate(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("vi-VN");
}

export default function ReviewList({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return <div className="empty">Tour này chưa có đánh giá.</div>;
  return (
    <div className="grid gap-4">
      {reviews.map((review) => (
        <article key={review.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><strong className="text-slate-900">{review.userName ?? `Khách hàng #${review.userId ?? "-"}`}</strong><div className="mt-2 flex gap-0.5 text-amber-500">{[1,2,3,4,5].map((value) => <Star key={value} size={15} fill={value <= (review.rating ?? 0) ? "currentColor" : "none"} className={value <= (review.rating ?? 0) ? "" : "text-slate-300"}/>)}</div></div>
            <span className="text-xs text-slate-400">{formatDate(review.createdAt)}</span>
          </div>
          <p className="mb-0 mt-4 text-sm leading-7 text-slate-600">{review.content ?? "Không có nội dung."}</p>
        </article>
      ))}
    </div>
  );
}
