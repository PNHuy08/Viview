import React from "react";
import { CheckCircle2, AlertCircle, Calendar, Users, Sparkles } from "lucide-react";
import type { GuideDeparture } from "../types/guide";
import { formatDateVN } from "@/lib/utils/date";

interface Props {
  departures: GuideDeparture[];
  onOpenCompleteModal: (dep: GuideDeparture) => void;
}

export default function GuideQuickActionBar({ departures, onOpenCompleteModal }: Props) {
  const now = new Date();

  // Tìm các chuyến đi đã đến hạn hoàn thành (ngày kết thúc đã qua hoặc đang trong tour nhưng chưa complete)
  const pendingCompleteDepartures = departures.filter((dep) => {
    if (dep.status === "COMPLETED" || dep.status === "CANCELLED") return false;
    const end = new Date(dep.endAt);
    return now >= end;
  });

  // Tìm các chuyến đi đang diễn ra hôm nay
  const ongoingDepartures = departures.filter((dep) => {
    if (dep.status === "COMPLETED" || dep.status === "CANCELLED") return false;
    const start = new Date(dep.startAt);
    const end = new Date(dep.endAt);
    return now >= start && now < end;
  });

  // Chuyến đi ưu tiên cần chốt hoàn thành nhất
  const urgentDeparture = pendingCompleteDepartures[0] || ongoingDepartures[0];

  if (!urgentDeparture) {
    return null;
  }

  const isOverdue = now >= new Date(urgentDeparture.endAt);

  return (
    <div
      style={{
        background: isOverdue ? "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)" : "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)",
        border: isOverdue ? "1px solid #fde68a" : "1px solid #bbf7d0",
        borderRadius: "12px",
        padding: "16px 20px",
        marginBottom: "20px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.03)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "16px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <div
          style={{
            width: "44px",
            height: "44px",
            borderRadius: "10px",
            background: isOverdue ? "#f59e0b" : "#16a34a",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffffff",
            flexShrink: 0,
          }}
        >
          {isOverdue ? <AlertCircle size={24} /> : <Sparkles size={24} />}
        </div>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
            <span
              style={{
                fontSize: "11px",
                fontWeight: 700,
                textTransform: "uppercase",
                padding: "2px 8px",
                borderRadius: "4px",
                background: isOverdue ? "#b45309" : "#15803d",
                color: "#ffffff",
              }}
            >
              {isOverdue ? "CẦN CHỐT HOÀN THÀNH" : "TOUR ĐANG DIỄN RA"}
            </span>
            <strong style={{ fontSize: "14px", color: "#0f172a" }}>{urgentDeparture.departureCode}</strong>
            <span style={{ fontSize: "13px", color: "#64748b" }}>• {urgentDeparture.tourTitle}</span>
          </div>
          <div style={{ fontSize: "12px", color: "#475569", display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <Calendar size={13} /> {formatDateVN(urgentDeparture.startAt)} - {formatDateVN(urgentDeparture.endAt)}
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <Users size={13} /> {urgentDeparture.bookedSeats} / {urgentDeparture.capacity} Khách
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onOpenCompleteModal(urgentDeparture)}
        style={{
          background: "#16a34a",
          color: "#ffffff",
          border: "none",
          borderRadius: "8px",
          padding: "10px 18px",
          fontSize: "13px",
          fontWeight: 700,
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          boxShadow: "0 2px 4px rgba(22, 163, 74, 0.3)",
          whiteSpace: "nowrap",
        }}
      >
        <CheckCircle2 size={16} /> Xác Nhận Hoàn Thành & Mở Review
      </button>
    </div>
  );
}
