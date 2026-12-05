"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { reviewService } from "../services/reviewService";
import type { Review, ReviewStatus } from "../types/review";
import { authSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";

export function useManagerReviews(initialPageSize = 5) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [starFilter, setStarFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [reportingReview, setReportingReview] = useState<Review | null>(null);
  const [reportReasonText, setReportReasonText] = useState<string>("");
  const [isSubmittingReport, setIsSubmittingReport] = useState<boolean>(false);

  const canViewReviews = authSession.hasPermission(PERMISSIONS.REVIEW_VIEW);
  const canModerateReviews = authSession.hasPermission(
    PERMISSIONS.REVIEW_MODERATE,
  );
  const canDeleteReviews = authSession.hasPermission(
    PERMISSIONS.REVIEW_DELETE,
  );
  const canReportReviews = authSession.hasPermission(
    PERMISSIONS.REVIEW_REPORT,
  );

  const showNotification = useCallback(
    (type: "success" | "error", message: string) => {
      setNotification({ type, message });

      const timer = setTimeout(() => {
        setNotification(null);
      }, 4000);
      return () => clearTimeout(timer);
    },
    [],
  );

  const fetchReviews = useCallback(async () => {
    if (!canViewReviews) {
      setReviews([]);
      setLoading(false);
      return;
    }

    const rating = starFilter !== "ALL" ? Number(starFilter) : null;
    const status =
      statusFilter !== "ALL" ? (statusFilter as ReviewStatus) : null;

    try {
      const data = await reviewService.getAdminReviews(rating, status);
      setReviews(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu reviews quản trị:", error);
      showNotification(
        "error",
        "Không thể kết nối đến máy chủ để lấy danh sách đánh giá.",
      );
    } finally {
      setLoading(false);
    }
  }, [canViewReviews, showNotification, starFilter, statusFilter]);

  useEffect(() => {
    void fetchReviews();
  }, [fetchReviews]);

  const handleOpenReportModal = (review: Review) => {
    if (!canReportReviews) return;
    setReportingReview(review);
    setReportReasonText(
      "Nội dung không phù hợp / ngôn từ xúc phạm / vi phạm tiêu chuẩn cộng đồng",
    );
  };

  const handleCloseReportModal = () => {
    setReportingReview(null);
    setReportReasonText("");
  };

  const handleSubmitReport = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!reportingReview || !reportReasonText.trim()) return;

    try {
      setIsSubmittingReport(true);
      await reviewService.reportReview(
        reportingReview.id,
        reportReasonText.trim(),
      );
      showNotification(
        "success",
        `Đã gửi báo cáo đánh giá #${reportingReview.id} tới Ban Quản Trị thành công.`,
      );
      handleCloseReportModal();
      await fetchReviews();
    } catch (error) {
      console.error("Lỗi khi báo cáo đánh giá:", error);
      showNotification(
        "error",
        "Không thể gửi báo cáo đánh giá. Vui lòng thử lại sau.",
      );
    } finally {
      setIsSubmittingReport(false);
    }
  };

  const handleToggleStatus = async (review: Review) => {
    if (!canModerateReviews) return;

    const newStatus: ReviewStatus =
      review.status === "APPROVED" ? "HIDDEN" : "APPROVED";

    try {
      setActionLoadingId(review.id);
      await reviewService.updateStatus(review.id, newStatus);
      showNotification(
        "success",
        `Đã chuyển trạng thái đánh giá #${review.id} sang: ${
          newStatus === "APPROVED" ? "ĐÃ DUYỆT" : "ẨN"
        }`,
      );
      await fetchReviews();
    } catch (error) {
      console.error("Lỗi khi cập nhật trạng thái review:", error);
      showNotification(
        "error",
        "Có lỗi xảy ra khi cập nhật trạng thái đánh giá.",
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!canDeleteReviews) return;

    if (
      !window.confirm(
        `Bạn có chắc chắn muốn xóa vĩnh viễn đánh giá #${id} khỏi hệ thống?`,
      )
    ) {
      return;
    }

    try {
      setActionLoadingId(id);
      await reviewService.remove(id);
      showNotification("success", `Đã xóa thành công đánh giá #${id}`);
      await fetchReviews();
    } catch (error) {
      console.error("Lỗi khi xóa review:", error);
      showNotification("error", "Không thể xóa đánh giá. Vui lòng thử lại.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      if (!searchKeyword.trim()) return true;

      const keyword = searchKeyword.toLowerCase();
      return (
        (review.userName && review.userName.toLowerCase().includes(keyword)) ||
        (review.tourTitle &&
          review.tourTitle.toLowerCase().includes(keyword)) ||
        (review.content && review.content.toLowerCase().includes(keyword))
      );
    });
  }, [reviews, searchKeyword]);

  const totalPages = Math.ceil(filteredReviews.length / pageSize) || 1;

  const paginatedReviews = useMemo(() => {
    return filteredReviews.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize,
    );
  }, [currentPage, filteredReviews, pageSize]);

  return {
    reviews: paginatedReviews,
    totalCount: filteredReviews.length,
    loading,
    actionLoadingId,
    starFilter,
    setStarFilter,
    statusFilter,
    setStatusFilter,
    searchKeyword,
    setSearchKeyword,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    notification,
    reportingReview,
    reportReasonText,
    setReportReasonText,
    isSubmittingReport,
    canViewReviews,
    canModerateReviews,
    canDeleteReviews,
    canReportReviews,
    fetchReviews,
    handleOpenReportModal,
    handleCloseReportModal,
    handleSubmitReport,
    handleToggleStatus,
    handleDelete,
  };
}
