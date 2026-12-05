"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { REGION_OPTIONS, SEASONS_LIST } from "./constants";

interface TourListingHeaderProps {
  keyword: string;
  selectedRegion: string;
  selectedSeasonId: number | null;
  onKeywordChange: (keyword: string) => void;
  onRegionChange: (region: string) => void;
  onSeasonChange: (seasonId: number | null) => void;
}

export function TourListingHeader({
  keyword,
  selectedRegion,
  selectedSeasonId,
  onKeywordChange,
  onRegionChange,
  onSeasonChange,
}: TourListingHeaderProps) {
  return (
    <div style={{ backgroundColor: "#ffffff", borderBottom: "1px solid #e2e8f0", padding: "24px 0 32px" }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#64748b", marginBottom: "16px" }}>
          <Link href="/" style={{ color: "#0f766e", textDecoration: "none", fontWeight: "600", display: "flex", alignItems: "center", gap: "4px" }}>
            🏠 Trang chủ
          </Link>
          <span>›</span>
          <span style={{ color: "#1e293b", fontWeight: "600" }}>Tất cả tour du lịch</span>
        </div>

        <h1 style={{ fontSize: "clamp(26px, 3.5vw, 36px)", fontWeight: "800", color: "#0f172a", margin: "0 0 8px 0" }}>
          Khám Phá Các Tour Du Lịch
        </h1>
        <p style={{ fontSize: "15px", color: "#64748b", margin: "0 0 24px 0" }}>
          Tìm kiếm và chọn lọc hơn 50+ hành trình hấp dẫn với giá ưu đãi
        </p>

        <div style={{ position: "relative", marginBottom: "20px" }}>
          <Search size={20} color="#94a3b8" style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)" }} />
          <input
            type="text"
            value={keyword}
            onChange={(event) => onKeywordChange(event.target.value)}
            placeholder="Nhập tên tour, địa điểm (Hạ Long, Sa Pa, Đà Nẵng...)..."
            style={{
              width: "100%",
              padding: "14px 16px 14px 48px",
              borderRadius: "12px",
              border: "1px solid #cbd5e1",
              fontSize: "15px",
              color: "#1e293b",
              outline: "none",
              backgroundColor: "#ffffff",
              boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
            }}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: "12.5px", fontWeight: "700", color: "#64748b", minWidth: "80px" }}>
              Vùng miền:
            </span>
            {REGION_OPTIONS.map((region) => {
              const isActive = selectedRegion === region;

              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => onRegionChange(region)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "8px",
                    fontSize: "13px",
                    fontWeight: "600",
                    border: isActive ? "1px solid #0f766e" : "1px solid #cbd5e1",
                    backgroundColor: isActive ? "#0f766e" : "#ffffff",
                    color: isActive ? "#ffffff" : "#475569",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  {region}
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: "12.5px", fontWeight: "700", color: "#64748b", minWidth: "80px" }}>
              Mùa du lịch:
            </span>
            {SEASONS_LIST.map((season) => {
              const isActive = (season.id === 0 && selectedSeasonId === null) || selectedSeasonId === season.id;

              return (
                <button
                  key={season.id}
                  type="button"
                  onClick={() => onSeasonChange(season.id === 0 ? null : season.id)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "8px",
                    fontSize: "13px",
                    fontWeight: "600",
                    border: isActive ? "1px solid #c2410c" : "1px solid #cbd5e1",
                    backgroundColor: isActive ? "#ea580c" : "#ffffff",
                    color: isActive ? "#ffffff" : "#475569",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    transition: "all 0.2s",
                  }}
                >
                  <span>{season.icon}</span>
                  <span>{season.label}</span>
                  {season.id !== 0 && (
                    <span style={{ fontSize: "11px", opacity: isActive ? 0.9 : 0.65 }}>
                      ({season.id === 1 ? "T1-T3" : season.id === 2 ? "T4-T7" : season.id === 3 ? "T8-T10" : "T11-T12"})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
