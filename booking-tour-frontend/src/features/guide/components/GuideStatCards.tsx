import React from "react";
import { Compass, Clock, CheckCircle2 } from "lucide-react";
import type { GuideSummaryStats } from "../types/guide";

export default function GuideStatCards({ stats }: { stats: GuideSummaryStats }) {
    return (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "24px" }}>
            <div className="admin-stat-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                        <div style={{ fontSize: "13px", color: "#64748b", fontWeight: 500 }}>Tổng Chuyến Đi Được Giao</div>
                        <div style={{ fontSize: "28px", fontWeight: 700, color: "#0f172a", marginTop: "4px" }}>{stats.totalDepartures}</div>
                    </div>
                    <div style={{ padding: "12px", background: "#e0f2fe", borderRadius: "12px", color: "#0284c7" }}>
                        <Compass size={24} />
                    </div>
                </div>
            </div>

            <div className="admin-stat-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                        <div style={{ fontSize: "13px", color: "#64748b", fontWeight: 500 }}>Sắp Khởi Hành / Đang Chạy</div>
                        <div style={{ fontSize: "28px", fontWeight: 700, color: "#d97706", marginTop: "4px" }}>{stats.upcomingCount + stats.inProgressCount}</div>
                    </div>
                    <div style={{ padding: "12px", background: "#fef3c7", borderRadius: "12px", color: "#d97706" }}>
                        <Clock size={24} />
                    </div>
                </div>
            </div>

            <div className="admin-stat-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                        <div style={{ fontSize: "13px", color: "#64748b", fontWeight: 500 }}>Đã Hoàn Thành (Mở Review)</div>
                        <div style={{ fontSize: "28px", fontWeight: 700, color: "#16a34a", marginTop: "4px" }}>{stats.completedCount}</div>
                    </div>
                    <div style={{ padding: "12px", background: "#dcfce7", borderRadius: "12px", color: "#16a34a" }}>
                        <CheckCircle2 size={24} />
                    </div>
                </div>
            </div>
        </div>
    );
}