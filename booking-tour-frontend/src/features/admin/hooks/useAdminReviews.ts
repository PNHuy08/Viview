"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { reviewService } from "@/features/reviews/services/reviewService";
import type { Review, ReviewStatus } from "@/features/reviews/types/review";

export function useAdminReviews(initialPageSize = 10) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [starFilter, setStarFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [reportedFilter, setReportedFilter] = useState<string>("ALL");
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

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
    const rating = starFilter !== "ALL" ? Number(starFilter) : null;
    const status =
      statusFilter !== "ALL" ? (statusFilter as ReviewStatus) : null;
    const isReported =
      reportedFilter === "REPORTED"
        ? true
        : reportedFilter === "NORMAL"
          ? false
          : null;

    try {
      const data = await reviewService.getAdminReviews(
        rating,
        status,
        isReported,
      );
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
  }, [reportedFilter, showNotification, starFilter, statusFilter]);

  useEffect(() => {
    let isCancelled = false;

    async function load() {
      const rating = starFilter !== "ALL" ? Number(starFilter) : null;
      const status =
        statusFilter !== "ALL" ? (statusFilter as ReviewStatus) : null;
      const isReported =
        reportedFilter === "REPORTED"
          ? true
          : reportedFilter === "NORMAL"
            ? false
            : null;

      try {
        const data = await reviewService.getAdminReviews(
          rating,
          status,
          isReported,
        );
        if (!isCancelled) {
          setReviews(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        if (!isCancelled) {
          console.error("Lỗi khi tải dữ liệu reviews quản trị:", error);
          showNotification(
            "error",
            "Không thể kết nối đến máy chủ để lấy danh sách đánh giá.",
          );
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      isCancelled = true;
    };
  }, [reportedFilter, showNotification, starFilter, statusFilter]);

  const handleToggleStatus = async (review: Review) => {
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

  const handleDismissReport = async (id: number) => {
    try {
      setActionLoadingId(id);
      await reviewService.dismissReport(id);
      showNotification("success", `Đã bác bỏ báo cáo cho đánh giá #${id}`);
      await fetchReviews();
    } catch (error) {
      console.error("Lỗi khi bác bỏ báo cáo:", error);
      showNotification("error", "Không thể bác bỏ báo cáo. Vui lòng thử lại.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDelete = async (id: number) => {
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
    reportedFilter,
    setReportedFilter,
    searchKeyword,
    setSearchKeyword,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    notification,
    fetchReviews,
    handleToggleStatus,
    handleDismissReport,
    handleDelete,
  };
}
