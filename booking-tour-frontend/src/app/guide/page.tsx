"use client";

import React from "react";
import { useGuideDepartures } from "@/features/guide/hooks/useGuideDepartures";
import GuideHeader from "@/features/guide/components/GuideHeader";
import GuideStatCards from "@/features/guide/components/GuideStatCards";
import GuideQuickActionBar from "@/features/guide/components/GuideQuickActionBar";
import GuideDepartureTable from "@/features/guide/components/GuideDepartureTable";
import GuideDepartureCard from "@/features/guide/components/GuideDepartureCard";
import GuidePagination from "@/features/guide/components/GuidePagination";
import CompleteDepartureModal from "@/features/guide/components/CompleteDepartureModal";
import GuidePassengerListModal from "@/features/guide/components/GuidePassengerListModal";
import type { GuideDeparture } from "@/features/guide/types/guide";

export default function GuidePage() {
  const {
    departures,
    rawDepartures,
    totalItems,
    allDeparturesCount,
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
    handleConfirmComplete,
  } = useGuideDepartures();

  const [selectedDepartureForCheckIn, setSelectedDepartureForCheckIn] = React.useState<GuideDeparture | null>(null);

  return (
    <>
      <GuideHeader searchKeyword={searchKeyword} onSearchChange={setSearchKeyword} />

      <main style={{ padding: "28px 24px", flex: 1, overflowY: "auto" }}>
        {/* Page Title & Breadcrumb */}
        <div style={{ marginBottom: "22px" }}>
          <h1 style={{ fontSize: "24px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px 0" }}>
            Lịch Dẫn Tour Cá Nhân & Chuyến Đi Được Phân Công
          </h1>
          <div style={{ fontSize: "13px", color: "#64748b", display: "flex", alignItems: "center", gap: "6px" }}>
            <span>Trang chủ</span>
            <span>/</span>
            <span>Hướng dẫn viên</span>
            <span>/</span>
            <span style={{ color: "#0284c7", fontWeight: 600 }}>Lịch dẫn tour cá nhân</span>
          </div>
        </div>

        {/* Quick Action Hero Bar: Đưa nút hoàn thành lên trên đầu nếu có chuyến đang chạy/đến hạn */}
        {!loading && (
          <GuideQuickActionBar
            departures={rawDepartures}
            onOpenCompleteModal={(dep) => setSelectedDepartureForComplete(dep)}
          />
        )}

        {/* Thống kê nhanh */}
        <GuideStatCards stats={stats} />

        {/* Danh sách chuyến đi Container */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
            overflow: "hidden",
          }}
        >
          {/* Header Filter Tabs */}
          <div
            style={{
              padding: "18px 20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              borderBottom: "1px solid #f1f5f9",
            }}
          >
            <div>
              <div style={{ fontSize: "16px", fontWeight: 700, color: "#0f172a" }}>
                Danh Sách Các Chuyến Đi Được Phân Công
              </div>
              <div style={{ fontSize: "13px", color: "#64748b", marginTop: "2px" }}>
                Theo dõi chuyến đi và bấm <strong>Hoàn thành tour</strong> để mở quyền đánh giá cho khách hàng.
              </div>
            </div>

            {/* Filter Tabs */}
            <div style={{ display: "flex", gap: "6px" }}>
              {(
                [
                  { key: "ALL", label: `Tất Cả (${allDeparturesCount})` },
                  { key: "UPCOMING", label: `Sắp Đi (${stats.upcomingCount})` },
                  { key: "COMPLETED", label: `Đã Hoàn Thành (${stats.completedCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveFilter(tab.key)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "6px",
                    fontSize: "13px",
                    fontWeight: 600,
                    border: "none",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    background: activeFilter === tab.key ? "#0284c7" : "#f1f5f9",
                    color: activeFilter === tab.key ? "#ffffff" : "#475569",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Nội dung danh sách */}
          {loading ? (
            <div style={{ padding: "48px", textAlign: "center", color: "#64748b" }}>
              Đang tải danh sách chuyến đi...
            </div>
          ) : error ? (
            <div style={{ margin: "20px", padding: "20px", color: "#dc2626", background: "#fef2f2", borderRadius: "8px" }}>
              {error}
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block">
                <GuideDepartureTable
                  departures={departures}
                  onOpenCompleteModal={(dep) => setSelectedDepartureForComplete(dep)}
                  onOpenCheckInModal={(dep) => setSelectedDepartureForCheckIn(dep)}
                />
              </div>

              {/* Mobile Card View */}
              <div className="block md:hidden" style={{ padding: "16px" }}>
                {departures.map((dep) => (
                  <GuideDepartureCard
                    key={dep.departureId}
                    departure={dep}
                    onOpenCompleteModal={(depItem) => setSelectedDepartureForComplete(depItem)}
                  />
                ))}
              </div>

              {/* Phân trang */}
              <GuidePagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                pageSize={pageSize}
                onPageChange={(page) => setCurrentPage(page)}
              />
            </>
          )}
        </div>
      </main>

      {/* Modal Điểm Danh Hành Khách */}
      {selectedDepartureForCheckIn && (
        <GuidePassengerListModal
          departure={selectedDepartureForCheckIn}
          onClose={() => setSelectedDepartureForCheckIn(null)}
        />
      )}

      {/* Modal Xác nhận Hoàn thành Tour */}
      <CompleteDepartureModal
        departure={selectedDepartureForComplete}
        isOpen={Boolean(selectedDepartureForComplete)}
        isLoading={isSubmitting}
        onClose={() => setSelectedDepartureForComplete(null)}
        onConfirm={handleConfirmComplete}
      />
    </>
  );
}