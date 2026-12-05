import React, { useState, useEffect } from "react";
import { X, Users, CheckCircle2, Circle, Phone, Search, Loader2 } from "lucide-react";
import { guideApi } from "../api/guideApi";
import type { GuideDeparture, DepartureParticipantsSummary, Participant } from "../types/guide";

interface Props {
    departure: GuideDeparture;
    onClose: () => void;
}

export default function GuidePassengerListModal({ departure, onClose }: Props) {
    const [data, setData] = useState<DepartureParticipantsSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [updatingId, setUpdatingId] = useState<number | null>(null);

    useEffect(() => {
        guideApi.getParticipants(departure.departureId)
            .then(setData)
            .catch((err) => console.error("Lỗi khi tải danh sách:", err))
            .finally(() => setLoading(false));
    }, [departure.departureId]);

    const handleToggle = async (p: Participant) => {
        setUpdatingId(p.bookingId);
        try {
            const updated = await guideApi.toggleCheckIn(
                departure.departureId,
                p.bookingId,
                !p.isCheckedIn,
                p.checkinNote
            );
            setData((prev) => {
                if (!prev) return prev;
                const newParticipants = prev.participants.map((item) =>
                    item.bookingId === p.bookingId ? updated : item
                );
                const newCheckedIn = newParticipants
                    .filter((x) => x.isCheckedIn)
                    .reduce((sum, x) => sum + x.totalSeats, 0);
                return {
                    ...prev,
                    totalCheckedInSeats: newCheckedIn,
                    participants: newParticipants,
                };
            });
        } catch (err) {
            alert("Không thể cập nhật trạng thái điểm danh");
        } finally {
            setUpdatingId(null);
        }
    };

    const filtered = data?.participants.filter(
        (p) =>
            p.customerName.toLowerCase().includes(search.toLowerCase()) ||
            p.customerPhone.includes(search)
    ) ?? [];

    const percent = data?.totalSeatsReserved ? Math.round((data.totalCheckedInSeats / data.totalSeatsReserved) * 100) : 0;

    return (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "16px" }}>
            <div style={{ background: "#ffffff", borderRadius: "16px", maxWidth: "700px", width: "100%", maxHeight: "85vh", display: "flex", flexDirection: "column", boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.2)" }}>
                {/* Header */}
                <div style={{ padding: "20px 24px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                        <h3 style={{ fontSize: "18px", fontWeight: 700, margin: 0, color: "#0f172a" }}>
                            Điểm Danh Hành Khách ({departure.departureCode})
                        </h3>
                        <p style={{ fontSize: "13px", color: "#64748b", margin: "4px 0 0 0" }}>{departure.tourTitle}</p>
                    </div>
                    <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#64748b" }}>
                        <X size={20} />
                    </button>
                </div>

                {/* Progress & Search */}
                <div style={{ padding: "16px 24px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", fontSize: "13px" }}>
                        <span style={{ fontWeight: 600, color: "#334155" }}>
                            Tiến độ: {data?.totalCheckedInSeats ?? 0} / {data?.totalSeatsReserved ?? 0} Khách ({percent}%)
                        </span>
                    </div>
                    <div style={{ height: "8px", background: "#e2e8f0", borderRadius: "999px", overflow: "hidden", marginBottom: "12px" }}>
                        <div style={{ height: "100%", width: `${percent}%`, background: percent === 100 ? "#16a34a" : "#0284c7", transition: "width 0.3s" }} />
                    </div>
                    <div style={{ position: "relative" }}>
                        <Search size={16} color="#94a3b8" style={{ position: "absolute", left: "12px", top: "10px" }} />
                        <input
                            type="text"
                            placeholder="Tìm theo tên hoặc số điện thoại..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ width: "100%", padding: "8px 12px 8px 36px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "13px" }}
                        />
                    </div>
                </div>

                {/* List */}
                <div style={{ padding: "16px 24px", overflowY: "auto", flex: 1 }}>
                    {loading ? (
                        <div style={{ textAlign: "center", padding: "32px", color: "#64748b" }}>
                            <Loader2 size={24} className="animate-spin" /> Đang tải danh sách đoàn...
                        </div>
                    ) : filtered.length === 0 ? (
                        <div style={{ textAlign: "center", padding: "32px", color: "#64748b" }}>Không có khách nào.</div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            {filtered.map((p) => (
                                <div
                                    key={p.bookingId}
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        padding: "12px 16px",
                                        borderRadius: "10px",
                                        border: p.isCheckedIn ? "1px solid #bbf7d0" : "1px solid #e2e8f0",
                                        background: p.isCheckedIn ? "#f0fdf4" : "#ffffff",
                                    }}
                                >
                                    <div>
                                        <div style={{ fontWeight: 600, color: "#0f172a", fontSize: "14px" }}>{p.customerName}</div>
                                        <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "12px", color: "#64748b", marginTop: "2px" }}>
                                            {p.customerPhone && (
                                                <a href={`tel:${p.customerPhone}`} style={{ color: "#0284c7", display: "flex", alignItems: "center", gap: "4px", textDecoration: "none" }}>
                                                    <Phone size={12} /> {p.customerPhone}
                                                </a>
                                            )}
                                            <span>Số vé: <strong>{p.totalSeats}</strong> ({p.ticketQuantity} lớn{p.childQuantity ? `, ${p.childQuantity} nhỏ` : ""})</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleToggle(p)}
                                        disabled={updatingId === p.bookingId}
                                        style={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "6px",
                                            padding: "8px 14px",
                                            borderRadius: "8px",
                                            fontSize: "13px",
                                            fontWeight: 600,
                                            cursor: "pointer",
                                            border: "none",
                                            background: p.isCheckedIn ? "#16a34a" : "#e2e8f0",
                                            color: p.isCheckedIn ? "#ffffff" : "#475569",
                                        }}
                                    >
                                        {p.isCheckedIn ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                                        {p.isCheckedIn ? "Đã có mặt" : "Điểm danh"}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}