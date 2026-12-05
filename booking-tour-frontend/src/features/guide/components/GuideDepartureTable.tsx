import React from "react";
import Link from "next/link";
import { Calendar, Users, CheckCircle, ExternalLink, Clock, AlertTriangle } from "lucide-react";
import type { GuideDeparture } from "../types/guide";
import { formatDateVN, formatDateTimeVN } from "@/lib/utils/date";

interface Props {
  departures: GuideDeparture[];
  onOpenCompleteModal: (dep: GuideDeparture) => void;
  onOpenCheckInModal?: (dep: GuideDeparture) => void;
}

export default function GuideDepartureTable({
  departures,
  onOpenCompleteModal,
  onOpenCheckInModal,
}: Props) {
  if (departures.length === 0) {
    return (
      <div style={{ padding: "48px 16px", textAlign: "center", color: "#64748b" }}>
        Không tìm thấy chuyến đi nào phù hợp.
      </div>
    );
  }

  const now = new Date();

  return (
    <div className="table-responsive" style={{ overflowX: "auto" }}>
      <table className="admin-table" style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#f8fafc", textAlign: "left", fontSize: "12px", color: "#475569" }}>
            <th style={{ padding: "12px 16px" }}>MÃ CHUYẾN</th>
            <th style={{ padding: "12px 16px" }}>TÊN TOUR & HÀNH TRÌNH</th>
            <th style={{ padding: "12px 16px" }}>NGÀY KHỞI HÀNH</th>
            <th style={{ padding: "12px 16px" }}>SỐ KHÁCH</th>
            <th style={{ padding: "12px 16px" }}>TRẠNG THÁI</th>
            <th style={{ padding: "12px 16px", textAlign: "right" }}>THAO TÁC</th>
          </tr>
        </thead>
        <tbody>
          {departures.map((dep) => {
            const isCompleted = dep.status === "COMPLETED";
            const startDate = new Date(dep.startAt);
            const endDate = new Date(dep.endAt);
            
            // Logic trạng thái theo thời gian thực
            const isFuture = now < startDate;
            const isOngoing = now >= startDate && now <= endDate;
            const isPastDue = now > endDate && !isCompleted;

            return (
              <tr key={dep.departureId} style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "16px", fontWeight: 600, color: "#0284c7" }}>
                  {dep.departureCode}
                </td>
                <td style={{ padding: "16px" }}>
                  <div style={{ fontWeight: 600, color: "#0f172a", marginBottom: "2px" }}>
                    {dep.tourTitle}
                  </div>
                  <div style={{ fontSize: "12px", color: "#64748b" }}>
                    Thời lượng: {dep.durationDays} Ngày • Mã tour: {dep.tourCode}
                  </div>
                </td>
                <td style={{ padding: "16px", fontSize: "13px", color: "#334155" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Calendar size={14} color="#64748b" />
                    <span>{formatDateVN(dep.startAt)} - {formatDateVN(dep.endAt)}</span>
                  </div>
                </td>
                <td style={{ padding: "16px", fontSize: "13px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Users size={14} color="#64748b" />
                    <span style={{ fontWeight: 600, color: dep.bookedSeats > 0 ? "#0f172a" : "#94a3b8" }}>
                      {dep.bookedSeats} / {dep.capacity} Khách
                    </span>
                  </div>
                </td>
                <td style={{ padding: "16px" }}>
                  {isCompleted ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          padding: "4px 10px",
                          borderRadius: "999px",
                          fontSize: "12px",
                          fontWeight: 600,
                          background: "#dcfce7",
                          color: "#16a34a",
                          width: "fit-content",
                        }}
                      >
                        <CheckCircle size={13} /> ĐÃ HOÀN THÀNH
                      </span>
                      {dep.completedAt && (
                        <span style={{ fontSize: "11px", color: "#475569", display: "inline-flex", alignItems: "center", gap: "3px" }}>
                          <Clock size={11} color="#64748b" /> {formatDateTimeVN(dep.completedAt)}
                        </span>
                      )}
                      {now < endDate && (
                        <span
                          style={{
                            fontSize: "11px",
                            color: "#059669",
                            fontWeight: 500,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "3px",
                          }}
                        >
                          ⚡ Hoàn thành sớm hơn dự kiến
                        </span>
                      )}
                    </div>
                  ) : isPastDue ? (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        padding: "4px 10px",
                        borderRadius: "999px",
                        fontSize: "12px",
                        fontWeight: 600,
                        background: "#fee2e2",
                        color: "#dc2626",
                      }}
                    >
                      <AlertTriangle size={13} /> ĐẾN HẠN CHỐT
                    </span>
                  ) : isOngoing ? (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        padding: "4px 10px",
                        borderRadius: "999px",
                        fontSize: "12px",
                        fontWeight: 600,
                        background: "#fef3c7",
                        color: "#d97706",
                      }}
                    >
                      <Clock size={13} /> ĐANG DIỄN RA
                    </span>
                  ) : (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        padding: "4px 10px",
                        borderRadius: "999px",
                        fontSize: "12px",
                        fontWeight: 600,
                        background: "#e0f2fe",
                        color: "#0369a1",
                      }}
                    >
                      <Calendar size={13} /> SẮP KHỞI HÀNH
                    </span>
                  )}
                </td>
                <td style={{ padding: "16px", textAlign: "right" }}>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", alignItems: "center" }}>
                    {onOpenCheckInModal && !isCompleted && (
                      <button
                        type="button"
                        onClick={() => onOpenCheckInModal(dep)}
                        style={{
                          background: "#f0f9ff",
                          color: "#0284c7",
                          border: "1px solid #bae6fd",
                          fontSize: "12px",
                          fontWeight: 600,
                          padding: "6px 12px",
                          borderRadius: "6px",
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Users size={13} /> Điểm Danh
                      </button>
                    )}
                    {!isCompleted && (
                      <button
                        type="button"
                        onClick={() => onOpenCompleteModal(dep)}
                        disabled={isFuture}
                        title={isFuture ? "Chưa đến ngày khởi hành tour" : "Xác nhận hoàn thành tour để mở review"}
                        style={{
                          background: isFuture ? "#f1f5f9" : isPastDue ? "#dc2626" : "#16a34a",
                          color: isFuture ? "#94a3b8" : "#ffffff",
                          border: "none",
                          fontSize: "12px",
                          fontWeight: 600,
                          padding: "6px 12px",
                          borderRadius: "6px",
                          cursor: isFuture ? "not-allowed" : "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          boxShadow: isFuture ? "none" : "0 1px 2px rgba(0,0,0,0.1)",
                        }}
                      >
                        <CheckCircle size={14} />
                        {isPastDue ? "Chốt Hoàn Thành" : "Hoàn Thành Tour"}
                      </button>
                    )}
                    <Link
                      href={`/tours/${dep.tourId}`}
                      target="_blank"
                      className="admin-btn admin-btn-secondary"
                      style={{ fontSize: "12px", padding: "6px 10px", display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      <ExternalLink size={13} /> Xem Tour
                    </Link>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}