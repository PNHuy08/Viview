"use client";

import { RotateCcw, SlidersHorizontal, Star } from "lucide-react";
import { CATEGORIES_LIST, DURATION_OPTIONS, SEASONS_LIST, type DurationFilter } from "./constants";

interface TourListingSidebarProps {
  selectedCategoryId?: number | null;
  selectedSeasonId: number | null;
  maxPrice: number;
  durationFilters: DurationFilter[];
  ratingFilter: number;
  onReset: () => void;
  onCategoryChange: (categoryId: number | null) => void;
  onSeasonChange: (seasonId: number | null) => void;
  onMaxPriceChange: (price: number) => void;
  onDurationToggle: (duration: DurationFilter) => void;
  onRatingFilterChange: (rating: number) => void;
}

export function TourListingSidebar({
  selectedCategoryId = null,
  selectedSeasonId,
  maxPrice,
  durationFilters,
  ratingFilter,
  onReset,
  onCategoryChange,
  onSeasonChange,
  onMaxPriceChange,
  onDurationToggle,
  onRatingFilterChange,
}: TourListingSidebarProps) {
  return (
    <aside
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        padding: "20px",
        border: "1px solid #e2e8f0",
        boxShadow: "0 2px 12px rgba(0,0,0,0.03)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", paddingBottom: "12px", borderBottom: "1px solid #f1f5f9" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: "800", fontSize: "16px", color: "#1e293b" }}>
          <SlidersHorizontal size={18} color="#0f766e" />
          Bộ Lọc Tìm Kiếm
        </div>
        <button
          type="button"
          onClick={onReset}
          style={{
            background: "none",
            border: "none",
            color: "#0f766e",
            fontSize: "12.5px",
            fontWeight: "600",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          <RotateCcw size={12} /> Đặt lại
        </button>
      </div>

      <div style={{ marginBottom: "28px" }}>
        <label style={{ display: "block", fontSize: "14px", fontWeight: "700", color: "#1e293b", marginBottom: "12px" }}>
          Chủ Đề / Danh Mục Tour
        </label>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {CATEGORIES_LIST.map((category) => {
            const isChecked = (category.id === 0 && (selectedCategoryId === null || selectedCategoryId === 0)) || selectedCategoryId === category.id;

            return (
              <label
                key={category.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  fontSize: "13px",
                  color: isChecked ? "#0f766e" : "#334155",
                  fontWeight: isChecked ? "700" : "500",
                  cursor: "pointer",
                  padding: "6px 8px",
                  borderRadius: "6px",
                  backgroundColor: isChecked ? "#f0fdf4" : "transparent",
                  transition: "background-color 0.15s",
                }}
              >
                <input
                  type="radio"
                  name="sidebarCategory"
                  checked={isChecked}
                  onChange={() => onCategoryChange(category.id === 0 ? null : category.id)}
                  style={{ width: "15px", height: "15px", accentColor: "#0f766e", cursor: "pointer" }}
                />
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span>{category.icon}</span>
                  <span>{category.label}</span>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      <div style={{ marginBottom: "28px" }}>
        <label style={{ display: "block", fontSize: "14px", fontWeight: "700", color: "#1e293b", marginBottom: "12px" }}>
          Mùa Du Lịch Trong Năm
        </label>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {SEASONS_LIST.map((season) => {
            const isChecked = (season.id === 0 && selectedSeasonId === null) || selectedSeasonId === season.id;

            return (
              <label
                key={season.id}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "10px",
                  fontSize: "13px",
                  color: isChecked ? "#0f766e" : "#334155",
                  fontWeight: isChecked ? "700" : "500",
                  cursor: "pointer",
                  padding: "6px 8px",
                  borderRadius: "6px",
                  backgroundColor: isChecked ? "#f0fdf4" : "transparent",
                  transition: "background-color 0.15s",
                }}
              >
                <input
                  type="radio"
                  name="sidebarSeason"
                  checked={isChecked}
                  onChange={() => onSeasonChange(season.id === 0 ? null : season.id)}
                  style={{ marginTop: "2px", width: "15px", height: "15px", accentColor: "#0f766e", cursor: "pointer" }}
                />
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <span>{season.icon}</span>
                    <span>{season.label}</span>
                  </div>
                  {season.id !== 0 && (
                    <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "normal", display: "block" }}>
                      {season.desc}
                    </span>
                  )}
                </div>
              </label>
            );
          })}
        </div>
      </div>

      <div style={{ marginBottom: "28px" }}>
        <label style={{ display: "block", fontSize: "14px", fontWeight: "700", color: "#1e293b", marginBottom: "12px" }}>
          Mức Giá Tối Đa (VND)
        </label>
        <input
          type="range"
          min={500000}
          max={10000000}
          step={500000}
          value={maxPrice}
          onChange={(event) => onMaxPriceChange(Number(event.target.value))}
          style={{
            width: "100%",
            accentColor: "#0f766e",
            cursor: "pointer",
            marginBottom: "8px",
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#64748b", fontWeight: "600" }}>
          <span>500.000đ</span>
          <span style={{ color: "#0f766e", fontWeight: "800", fontSize: "13px" }}>
            {maxPrice >= 10000000 ? "10.000.000đ+" : maxPrice.toLocaleString("vi-VN") + "đ"}
          </span>
        </div>
      </div>

      <div style={{ marginBottom: "28px" }}>
        <label style={{ display: "block", fontSize: "14px", fontWeight: "700", color: "#1e293b", marginBottom: "12px" }}>
          Thời Lượng Tour
        </label>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {DURATION_OPTIONS.map((duration) => (
            <label key={duration.value} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13.5px", color: "#334155", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={durationFilters.includes(duration.value)}
                onChange={() => onDurationToggle(duration.value)}
                style={{ width: "16px", height: "16px", accentColor: "#0f766e", cursor: "pointer" }}
              />
              {duration.label}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label style={{ display: "block", fontSize: "14px", fontWeight: "700", color: "#1e293b", marginBottom: "12px" }}>
          Đánh Giá
        </label>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {[4.5, 4.0].map((rating) => (
            <label key={rating} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13.5px", color: "#334155", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={ratingFilter === rating}
                onChange={() => onRatingFilterChange(ratingFilter === rating ? 0 : rating)}
                style={{ width: "16px", height: "16px", accentColor: "#0f766e", cursor: "pointer" }}
              />
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <Star size={14} fill="#d97706" color="#d97706" /> Từ {rating.toFixed(1)} sao trở lên
              </span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
}
