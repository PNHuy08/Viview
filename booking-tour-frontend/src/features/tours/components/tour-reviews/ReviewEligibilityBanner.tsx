import Link from "next/link";
import { AlertCircle, Building2, CheckCircle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import type { ReviewEligibility } from "@/features/reviews/types/review";

interface ReviewEligibilityBannerProps {
  tourId: number;
  isMounted: boolean;
  hasCurrentUser: boolean;
  isManagerOrAdmin: boolean;
  eligibilityLoading: boolean;
  eligibility: ReviewEligibility | null;
}

export function ReviewEligibilityBanner({
  tourId,
  isMounted,
  hasCurrentUser,
  isManagerOrAdmin,
  eligibilityLoading,
  eligibility,
}: ReviewEligibilityBannerProps) {
  if (!isMounted) {
    return null;
  }

  const isAlreadyReviewed = Boolean(
    eligibility?.reason &&
      (eligibility.reason.includes("đã gửi đánh giá") ||
        eligibility.reason.includes("hoàn thành của mình rồi"))
  );

  return (
    <div className="mt-4">
      {!hasCurrentUser ? (
        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs text-slate-600 gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-teal-600 shrink-0" />
            <span>
              <strong>Chính sách minh bạch:</strong> Chỉ khách hàng đã đặt tour và hoàn thành chuyến đi (được Hướng dẫn viên xác nhận hoàn tất) mới có thể gửi đánh giá và chấm điểm sao.
            </span>
          </div>
          <Link href={`/login?redirect=/tours/${tourId}#reviews`} className="font-bold text-teal-700 hover:underline shrink-0">
            Đăng nhập ngay →
          </Link>
        </div>
      ) : isManagerOrAdmin ? (
        <div className="p-3 bg-teal-50 rounded-xl border border-teal-200 flex items-center gap-2 text-xs text-teal-800">
          <Building2 size={16} className="text-teal-600 shrink-0" />
          <span>
            <strong>Tài khoản Quản lý Tour / Admin:</strong> Bạn có toàn quyền gửi phản hồi chính thức hoặc trả lời bình luận của khách hàng cho bất kỳ tour nào.
          </span>
        </div>
      ) : eligibilityLoading ? (
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-2 text-xs text-slate-500">
          <Loader2 size={16} className="animate-spin text-teal-600 shrink-0" />
          <span>Đang kiểm tra lịch sử chuyến đi của bạn trên hệ thống...</span>
        </div>
      ) : eligibility?.canReview ? (
        <div className="p-3 bg-teal-50 rounded-xl border border-teal-200 flex items-center gap-2 text-xs text-teal-800">
          <CheckCircle size={16} className="text-teal-600 shrink-0" />
          <span>
            <strong>Đủ điều kiện đánh giá:</strong> {eligibility.reason}
          </span>
        </div>
      ) : isAlreadyReviewed ? (
        <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-start gap-2.5 text-xs text-emerald-900">
          <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <strong>Đã hoàn thành đánh giá:</strong> Cảm ơn bạn đã gửi đánh giá cho chuyến đi! Đánh giá và nhận xét của bạn đã được ghi nhận thành công trên hệ thống.
          </div>
        </div>
      ) : (
        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-2.5 text-xs text-amber-800">
          <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Chưa thể đánh giá:</strong> {eligibility?.reason}
          </div>
        </div>
      )}
    </div>
  );
}
