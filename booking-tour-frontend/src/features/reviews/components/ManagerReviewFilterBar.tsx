"use client";

import { RotateCw, Search } from "lucide-react";

interface ManagerReviewFilterBarProps {
  starFilter: string;
  onStarFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  searchKeyword: string;
  onSearchChange: (value: string) => void;
  onRefresh: () => void;
  loading: boolean;
}

export default function ManagerReviewFilterBar({
  starFilter,
  onStarFilterChange,
  statusFilter,
  onStatusFilterChange,
  searchKeyword,
  onSearchChange,
  onRefresh,
  loading,
}: ManagerReviewFilterBarProps) {
  return (
    <div className="admin-filters-bar">
      <div style={{ position: "relative", minWidth: "220px" }}>
        <Search
          size={14}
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
          placeholder="Tìm khách hàng, tour..."
          value={searchKeyword}
          onChange={(e) => onSearchChange(e.target.value)}
          className="admin-select"
          style={{ paddingLeft: "30px", width: "100%" }}
        />
      </div>

      <select
        className="admin-select"
        value={starFilter}
        onChange={(event) => onStarFilterChange(event.target.value)}
      >
        <option value="ALL">Tất Cả Số Sao</option>
        <option value="5">5 Sao ⭐⭐⭐⭐⭐</option>
        <option value="4">4 Sao ⭐⭐⭐⭐</option>
        <option value="3">3 Sao ⭐⭐⭐</option>
        <option value="2">2 Sao ⭐⭐</option>
        <option value="1">1 Sao ⭐</option>
      </select>

      <select
        className="admin-select"
        value={statusFilter}
        onChange={(event) => onStatusFilterChange(event.target.value)}
      >
        <option value="ALL">Tất Cả Trạng Thái</option>
        <option value="APPROVED">ĐÃ DUYỆT</option>
        <option value="HIDDEN">ẨN</option>
      </select>

      <button
        type="button"
        className="btn-refresh"
        onClick={onRefresh}
        disabled={loading}
      >
        <RotateCw size={15} className={loading ? "animate-spin" : ""} />
        <span>Làm Mới</span>
      </button>
    </div>
  );
}
