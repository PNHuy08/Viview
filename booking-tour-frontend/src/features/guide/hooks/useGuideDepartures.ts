import { useState, useEffect, useMemo, useCallback } from "react";
import { guideApi } from "../api/guideApi";
import type { GuideDeparture, GuideFilterStatus, GuideSummaryStats } from "../types/guide";

export function useGuideDepartures() {
  const [departures, setDepartures] = useState<GuideDeparture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchKeyword, setSearchKeyword] = useState("");
  const [activeFilter, setActiveFilter] = useState<GuideFilterStatus>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [selectedDepartureForComplete, setSelectedDepartureForComplete] = useState<GuideDeparture | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch dữ liệu từ Backend
  const fetchDepartures = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await guideApi.getMyDepartures();
      setDepartures(data || []);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Không thể tải danh sách chuyến đi.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartures();
  }, [fetchDepartures]);

  // Reset trang về 1 khi search hoặc đổi filter
  useEffect(() => {
    setCurrentPage(1);
  }, [searchKeyword, activeFilter]);

  // Thống kê nhanh số liệu
  const stats: GuideSummaryStats = useMemo(() => {
    const total = departures.length;
    const completed = departures.filter((d) => d.status === "COMPLETED").length;
    const inProgress = departures.filter((d) => d.status === "IN_PROGRESS").length;
    const upcoming = departures.filter((d) => d.status === "OPEN").length;

    return {
      totalDepartures: total,
      upcomingCount: upcoming,
      inProgressCount: inProgress,
      completedCount: completed,
    };
  }, [departures]);

  // Lọc danh sách theo từ khóa & tab
  const filteredDepartures = useMemo(() => {
    return departures.filter((dep) => {
      // 1. Khớp từ khóa tìm kiếm (tên tour, mã chuyến, mã tour)
      const keyword = searchKeyword.toLowerCase().trim();
      const matchKeyword =
        !keyword ||
        dep.tourTitle.toLowerCase().includes(keyword) ||
        dep.departureCode.toLowerCase().includes(keyword) ||
        dep.tourCode.toLowerCase().includes(keyword);

      if (!matchKeyword) return false;

      // 2. Khớp theo Filter Tab
      if (activeFilter === "ALL") return true;
      if (activeFilter === "UPCOMING") return dep.status === "OPEN";
      if (activeFilter === "IN_PROGRESS") return dep.status === "IN_PROGRESS";
      if (activeFilter === "COMPLETED") return dep.status === "COMPLETED";

      return true;
    });
  }, [departures, searchKeyword, activeFilter]);

  // Phân trang
  const totalPages = Math.max(1, Math.ceil(filteredDepartures.length / pageSize));
  const paginatedDepartures = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredDepartures.slice(start, start + pageSize);
  }, [filteredDepartures, currentPage, pageSize]);

  // Xử lý bắt đầu tour
  const handleStartTour = async (departureId: number) => {
    try {
      setIsSubmitting(true);
      const updated = await guideApi.startDeparture(departureId);
      setDepartures((prev) =>
        prev.map((d) => (d.departureId === updated.departureId ? updated : d))
      );
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Có lỗi xảy ra khi bắt đầu tour.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Xử lý xác nhận hoàn thành tour
  const handleConfirmComplete = async () => {
    if (!selectedDepartureForComplete) return;

    try {
      setIsSubmitting(true);
      const updated = await guideApi.completeDeparture(selectedDepartureForComplete.departureId);

      // Cập nhật lại state danh sách ngay lập tức
      setDepartures((prev) =>
        prev.map((d) => (d.departureId === updated.departureId ? updated : d))
      );
      setSelectedDepartureForComplete(null);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Có lỗi xảy ra khi hoàn thành tour.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    departures: paginatedDepartures,
    allFilteredDepartures: filteredDepartures,
    rawDepartures: departures,
    totalItems: filteredDepartures.length,
    allDeparturesCount: departures.length,
    loading,
    error,
    stats,
    searchKeyword,
    setSearchKeyword,
    activeFilter,
    setActiveFilter,
    currentPage,
    setCurrentPage,
    totalPages,
    pageSize,
    selectedDepartureForComplete,
    setSelectedDepartureForComplete,
    isSubmitting,
    handleStartTour,
    handleConfirmComplete,
    refetch: fetchDepartures,
  };
}