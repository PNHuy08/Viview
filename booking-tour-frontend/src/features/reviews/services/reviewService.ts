import { apiClient, publicApiClient } from "@/lib/api/client";
import type {
  CreateReviewRequest,
  Review,
  ReviewEligibility,
  ReviewStatus,
  UpdateReviewStatusRequest,
} from "../types/review";

export const reviewService = {
  // Lấy đánh giá đã duyệt của tour (dành cho người dùng/public)
  getTourReviews: async (tourId: number) => {
    try {
      const data = await publicApiClient<Review[]>(
        `/api/tours/${tourId}/reviews`,
      );

      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  },

  // Kiểm tra điều kiện đánh giá của tài khoản hiện tại cho tour này
  checkEligibility: (tourId: number) =>
    apiClient<ReviewEligibility>(
      `/api/tours/${tourId}/review-eligibility`,
    ),

  // Khách hàng / Quản lý gửi đánh giá mới
  create: (data: CreateReviewRequest) =>
    apiClient<Review>("/api/reviews", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  // Gửi báo cáo đánh giá vi phạm
  reportReview: (id: number, reason: string) =>
    apiClient<Review>(`/api/manager/reviews/${id}/report`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),
  // Admin bác bỏ báo cáo
  dismissReport: (id: number) =>
    apiClient<Review>(`/api/manager/reviews/${id}/dismiss-report`, {
      method: "POST",
    }),
  // Quản lý: Lấy toàn bộ đánh giá (hỗ trợ lọc theo số sao, trạng thái và báo cáo)
  getAdminReviews: async (
    rating?: number | null,
    status?: ReviewStatus | null,
    isReported?: boolean | null,
  ) => {
    const params = new URLSearchParams();

    if (rating) {
      params.set("rating", String(rating));
    }

    if (status) {
      params.set("status", status);
    }

    if (isReported !== undefined && isReported !== null) {
      params.set("isReported", String(isReported));
    }

    const queryString = params.toString();
    const query = queryString ? `?${queryString}` : "";

    const data = await apiClient<Review[]>(
      `/api/manager/reviews${query}`,
    );

    return Array.isArray(data) ? data : [];
  },

  // Quản lý: Cập nhật trạng thái duyệt/ẩn đánh giá
  updateStatus: (id: number, status: ReviewStatus) =>
    apiClient<Review>(`/api/manager/reviews/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({
        status,
      } as UpdateReviewStatusRequest),
    }),

  // Quản lý: Xóa đánh giá khỏi hệ thống
  remove: (id: number) =>
    apiClient<void>(`/api/manager/reviews/${id}`, {
      method: "DELETE",
    }),

  // Hướng dẫn viên / Quản lý: Xác nhận hoàn thành đơn đặt tour và gửi thông báo
  completeBooking: (bookingId: number) =>
    apiClient<unknown>(`/api/bookings/${bookingId}/complete`, {
      method: "POST",
    }),


};