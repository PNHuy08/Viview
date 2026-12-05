import React from "react";
import Link from "next/link";
import { Calendar, Users, CheckCircle, ExternalLink } from "lucide-react";
import type { GuideDeparture } from "../types/guide";
import { formatDateVN, formatDateTimeVN } from "@/lib/utils/date";

interface Props {
    departure: GuideDeparture;
    onOpenCompleteModal: (dep: GuideDeparture) => void;
}

export default function GuideDepartureCard({ departure, onOpenCompleteModal }: Props) {
    const isCompleted = departure.status === "COMPLETED";

    return (
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px", marginBottom: "12px", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                <span style={{ fontSize: "12px", fontWeight: 700, color: "#0284c7" }}>{departure.departureCode}</span>
                {isCompleted ? (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "2px" }}>
                        <span style={{ fontSize: "11px", fontWeight: 600, padding: "2px 8px", borderRadius: "999px", background: "#dcfce7", color: "#16a34a" }}>
                            ĐÃ HOÀN THÀNH
                        </span>
                        {departure.completedAt && (
                            <span style={{ fontSize: "10px", color: "#64748b" }}>
                                {formatDateTimeVN(departure.completedAt)}
                            </span>
                        )}
                        {new Date() < new Date(departure.endAt) && (
                            <span style={{ fontSize: "10px", color: "#059669", fontWeight: 500 }}>
                                ⚡ Sớm hơn dự kiến
                            </span>
                        )}
                    </div>
                ) : (
                    <span style={{ fontSize: "11px", fontWeight: 600, padding: "2px 8px", borderRadius: "999px", background: "#e0f2fe", color: "#0369a1" }}>
                        SẮP KHỞI HÀNH
                    </span>
                )}
            </div>

            <div style={{ fontSize: "15px", fontWeight: 700, color: "#0f172a", marginBottom: "6px" }}>
                {departure.tourTitle}
            </div>

            <div style={{ fontSize: "13px", color: "#64748b", display: "flex", flexDirection: "column", gap: "4px", marginBottom: "14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Calendar size={14} />
                    <span>{formatDateVN(departure.startAt)} - {formatDateVN(departure.endAt)}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Users size={14} />
                    <span>{departure.bookedSeats} / {departure.capacity} khách</span>
                </div>
            </div>

            <div style={{ display: "flex", gap: "8px", paddingTop: "10px", borderTop: "1px solid #f1f5f9" }}>
                {!isCompleted && (
                    <button
                        type="button"
                        onClick={() => onOpenCompleteModal(departure)}
                        className="admin-btn"
                        style={{ flex: 1, background: "#16a34a", color: "#fff", border: "none", fontSize: "13px", padding: "8px", justifyContent: "center", display: "flex", alignItems: "center", gap: "4px" }}
                    >
                        <CheckCircle size={15} /> Hoàn Thành Tour
                    </button>
                )}
                <Link
                    href={`/tours/${departure.tourId}`}
                    target="_blank"
                    className="admin-btn admin-btn-secondary"
                    style={{ padding: "8px 12px", display: "flex", alignItems: "center", justifyContent: "center" }}
                >
                    <ExternalLink size={15} />
                </Link>
            </div>
        </div>
    );
}