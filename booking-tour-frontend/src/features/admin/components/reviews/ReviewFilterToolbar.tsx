"use client";

import { MessageSquare, RotateCw, Search } from "lucide-react";

interface ReviewFilterToolbarProps {
  searchKeyword: string;
  onSearchChange: (keyword: string) => void;
  statusFilter: string;
  onStatusChange: (status: string) => void;
  starFilter: string;
  onStarChange: (stars: string) => void;
  reportedFilter?: string;
  onReportedChange?: (reported: string) => void;
  onRefresh: () => void;
  loading: boolean;
  totalCount: number;
}

export default function ReviewFilterToolbar({
  searchKeyword,
  onSearchChange,
  statusFilter,
  onStatusChange,
  starFilter,
  onStarChange,
  reportedFilter = "ALL",
  onReportedChange,
  onRefresh,
  loading,
  totalCount,
}: ReviewFilterToolbarProps) {
  return (
    <div
      className="reviews-toolbar"
      style={{ flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}
    >
      <div
        className="admin-filter-group"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          alignItems: "center",
        }}
      >
        <div style={{ position: "relative", minWidth: "220px" }}>
          <Search
            size={15}
            style={{
              position: "absolute",
              left: "10px",
              top: "50%",
              transform: "translateY(-50%)",
              color: "#94a3b8",
            }}
          />
          <input
            type="text"
            placeholder="Tìm khách hàng, tour, nội dung..."
            value={searchKeyword}
            onChange={(e) => onSearchChange(e.target.value)}
            className="admin-select"
            style={{ paddingLeft: "32px", width: "100%" }}
          />
        </div>

        <select
          className="admin-select"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
        >
          <option value="ALL">Tất Cả Trạng Thái</option>
          <option value="APPROVED">Đã Duyệt (Hiển thị)</option>
          <option value="HIDDEN">Đã Ẩn (Không hiển thị)</option>
        </select>

        {onReportedChange && (
          <select
            className="admin-select"
            value={reportedFilter}
            onChange={(e) => onReportedChange(e.target.value)}
            style={{
              borderColor: reportedFilter === "REPORTED" ? "#f59e0b" : undefined,
              color: reportedFilter === "REPORTED" ? "#b45309" : undefined,
              fontWeight: reportedFilter === "REPORTED" ? 600 : undefined,
            }}
          >
            <option value="ALL">Tất Cả Báo Cáo</option>
            <option value="REPORTED">⚠️ Bị Báo Cáo Vi Phạm</option>
            <option value="NORMAL">Không Bị Báo Cáo</option>
          </select>
        )}

        <select
          className="admin-select"
          value={starFilter}
          onChange={(e) => onStarChange(e.target.value)}
        >
          <option value="ALL">Tất Cả Số Sao</option>
          <option value="5">5 Sao ⭐⭐⭐⭐⭐</option>
          <option value="4">4 Sao ⭐⭐⭐⭐</option>
          <option value="3">3 Sao ⭐⭐⭐</option>
          <option value="2">2 Sao ⭐⭐</option>
          <option value="1">1 Sao ⭐</option>
        </select>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onRefresh}
          disabled={loading}
        >
          <RotateCw size={15} className={loading ? "animate-spin" : ""} />
          <span>Làm Mới</span>
        </button>
      </div>

      <span
        className="review-filter-badge"
        style={{
          marginLeft: "auto",
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
        }}
      >
        <MessageSquare size={13} /> {totalCount} đánh giá
      </span>
    </div>
  );
}
