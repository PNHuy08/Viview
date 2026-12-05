import Link from "next/link";
import type { ReactNode } from "react";
import { AlertTriangle, Clock, Flame, MapPin, Star } from "lucide-react";
import type { TourCard } from "../../types/tour";
import { getBadgeStyle, getSeasonBadgeText, hasNoDepartures } from "./utils";
import { NO_PLACE_LABEL } from "@/features/tours/utils/tourPlace";

interface TourListingCardProps {
  tour: TourCard;
}

export function TourListingCard({ tour }: TourListingCardProps) {
  const badgeStyle = getBadgeStyle(tour.tagBadge);
  const hasUnavailableDepartures = hasNoDepartures(tour);

  return (
    <Link
      href={`/tours/${tour.id}`}
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        overflow: "hidden",
        border: hasUnavailableDepartures ? "1px dashed #cbd5e1" : "1px solid #e2e8f0",
        boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
        textDecoration: "none",
        color: "inherit",
        display: "flex",
        flexDirection: "column",
        opacity: hasUnavailableDepartures ? 0.76 : 1,
        filter: hasUnavailableDepartures ? "grayscale(15%)" : "none",
        transition: "transform 0.2s, box-shadow 0.2s, opacity 0.2s",
      }}
    >
      <div style={{ position: "relative", height: "175px", overflow: "hidden" }}>
        <img
          src={tour.imageUrl || "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80"}
          alt={tour.title}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <span
          style={{
            position: "absolute",
            top: "10px",
            left: "10px",
            padding: "4px 10px",
            borderRadius: "12px",
            fontSize: "11px",
            fontWeight: "800",
            letterSpacing: "0.3px",
            display: "flex",
            alignItems: "center",
            gap: "4px",
            ...badgeStyle,
          }}
        >
          <Flame size={12} /> {tour.tagBadge || "Giá ưu đãi"}
        </span>

        {hasUnavailableDepartures && (
          <span
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              padding: "4px 8px",
              borderRadius: "10px",
              fontSize: "10.5px",
              fontWeight: "700",
              backgroundColor: "#fef3c7",
              color: "#b45309",
              border: "1px solid #fde68a",
              display: "flex",
              alignItems: "center",
              gap: "4px",
              boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
            }}
          >
            <AlertTriangle size={11} /> Chưa có chuyến đi
          </span>
        )}
      </div>

      <div style={{ padding: "16px", flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              backgroundColor: "#f0fdf4",
              color: "#16a34a",
              padding: "2px 6px",
              borderRadius: "6px",
              fontSize: "11px",
              fontWeight: "800",
            }}
          >
            <Star size={11} fill="#16a34a" /> {tour.rating ?? 4.8}
          </span>
          <span style={{ fontSize: "12px", fontWeight: "700", color: "#16a34a" }}>
            Tuyệt vời
          </span>
          <span style={{ fontSize: "11px", color: "#94a3b8" }}>
            ({tour.reviewsCount ?? 95})
          </span>
        </div>

        <h3
          style={{
            fontSize: "14.5px",
            fontWeight: "700",
            color: "#1e293b",
            margin: "0 0 10px 0",
            lineHeight: "1.4",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            minHeight: "40px",
          }}
        >
          {tour.title}
        </h3>

        <div style={{ display: "flex", alignItems: "center", gap: "14px", fontSize: "12px", color: "#64748b", marginBottom: "12px" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <Clock size={13} color="#64748b" /> {tour.durationDays} Ngày
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <MapPin size={13} color="#0f766e" /> Điểm đến: {tour.destination || NO_PLACE_LABEL}
          </span>
        </div>

        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "16px" }}>
          <TourTag>{tour.category?.name || "Khám phá"}</TourTag>
          <TourTag>{tour.region || "Toàn quốc"}</TourTag>
          {tour.season && (
            <span
              style={{
                padding: "3px 8px",
                borderRadius: "6px",
                border: "1px solid #fed7aa",
                backgroundColor: "#fff7ed",
                fontSize: "11px",
                color: "#c2410c",
                fontWeight: "700",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              {getSeasonBadgeText(tour.season.name)}
            </span>
          )}
        </div>

        <div
          style={{
            marginTop: "auto",
            borderTop: "1px solid #f1f5f9",
            paddingTop: "12px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          {hasUnavailableDepartures ? (
            <div style={{ fontSize: "11.5px", color: "#d97706", fontWeight: "700", display: "flex", alignItems: "center", gap: "4px" }}>
              <span style={{ display: "inline-block", width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#f59e0b" }} />
              Chưa có chuyến đi
            </div>
          ) : (
            <div style={{ fontSize: "11.5px", color: "#94a3b8" }}>
              {tour.departureDateText || "Khởi hành hàng tuần"}
            </div>
          )}
          <div style={{ textAlign: "right" }}>
            <span style={{ fontSize: "11px", color: "#64748b", display: "block" }}>Giá chỉ</span>
            <span style={{ fontSize: "16.5px", fontWeight: "800", color: "#ea580c" }}>
              {tour.price.toLocaleString("vi-VN")} đ
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function TourTag({ children }: { children: ReactNode }) {
  return (
    <span
      style={{
        padding: "3px 8px",
        borderRadius: "6px",
        border: "1px solid #e2e8f0",
        backgroundColor: "#f8fafc",
        fontSize: "11px",
        color: "#475569",
        fontWeight: "600",
      }}
    >
      {children}
    </span>
  );
}
