import Link from "next/link";
import { CalendarDays } from "lucide-react";
import type { TourCard as TourCardType } from "../types/tour";

export default function TourCard({ tour }: { tour: TourCardType }) {
  const getSeasonLabel = () => {
    if (!tour.season) return null;
    const name = tour.season.name;
    if (name.includes("Xuân")) return "🌸 Mùa Xuân";
    if (name.includes("Hè")) return "☀️ Mùa Hè";
    if (name.includes("Thu")) return "🍂 Mùa Thu";
    if (name.includes("Đông")) return "❄️ Mùa Đông";
    return `🗓️ ${name}`;
  };

  const seasonLabel = getSeasonLabel();

  return (
    <Link className="tour-card" href={`/tours/${tour.id}`}>
      <img
        className="tour-image"
        src={tour.imageUrl || "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80"}
        alt={tour.title}
      />
      <div className="tour-body">
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
          <span className="badge">{tour.category?.name || "Tour nổi bật"}</span>
          {seasonLabel && (
            <span
              style={{
                backgroundColor: "#fff7ed",
                color: "#c2410c",
                border: "1px solid #fed7aa",
                borderRadius: "4px",
                padding: "2px 6px",
                fontSize: "11px",
                fontWeight: "700",
              }}
            >
              {seasonLabel}
            </span>
          )}
        </div>
        <h3 className="tour-title" style={{ marginTop: 10 }}>{tour.title}</h3>
        <div className="tour-meta">
          <span><CalendarDays size={14} /> {tour.durationDays || 0} ngày</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end" }}>
          <span className="muted">Từ</span>
          <span className="price">{tour.price.toLocaleString("vi-VN")} ₫</span>
        </div>
      </div>
    </Link>
  );
}

