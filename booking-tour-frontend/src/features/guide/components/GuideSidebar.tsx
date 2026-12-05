"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Compass, CalendarDays, User, LogOut } from "lucide-react";
import { authSession } from "@/lib/auth/session";
import { guideApi } from "../api/guideApi";

export default function GuideSidebar({ assignedCount }: { assignedCount?: number }) {
  const user = authSession.user();
  const [count, setCount] = useState<number>(assignedCount ?? 0);

  useEffect(() => {
    if (typeof assignedCount === "number") {
      setCount(assignedCount);
    } else {
      guideApi
        .getMyDepartures()
        .then((data) => setCount(data?.length || 0))
        .catch(() => {});
    }
  }, [assignedCount]);

  const handleLogout = () => {
    authSession.clear();
    window.location.href = "/login";
  };

  return (
    <aside className="admin-sidebar" style={{ width: "260px", display: "flex", flexDirection: "column", background: "#0b1329", color: "#fff", flexShrink: 0 }}>
      {/* Brand Logo */}
      <div style={{ padding: "20px", display: "flex", alignItems: "center", gap: "10px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "#0ea5e9", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
          <Compass size={20} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: "15px", color: "#fff" }}>BookingTour</div>
          <div style={{ fontSize: "11px", color: "#38bdf8", letterSpacing: "0.5px", fontWeight: 600 }}>TOUR GUIDE PORTAL</div>
        </div>
      </div>

      {/* Guide Profile Card */}
      <div style={{ padding: "16px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "42px", height: "42px", borderRadius: "50%", background: "#0284c7", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "16px", color: "#fff" }}>
            {user?.fullName?.charAt(0) || "G"}
          </div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ fontWeight: 600, fontSize: "14px", color: "#f8fafc", whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden" }}>
              {user?.fullName || "Hướng Dẫn Viên"}
            </div>
            <div style={{ fontSize: "11px", color: "#fbbf24", fontWeight: 600 }}>★ HDV Dẫn Đoàn</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div style={{ flex: 1, padding: "16px 12px", display: "flex", flexDirection: "column", gap: "4px" }}>
        <div style={{ fontSize: "11px", textTransform: "uppercase", color: "#64748b", fontWeight: 700, padding: "8px 12px" }}>
          Chuyến Đi Của Tôi
        </div>

        <Link
          href="/guide"
          className="admin-nav-link"
          style={{ background: "#0284c7", color: "#ffffff", fontWeight: 600, borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "space-between" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <CalendarDays size={18} />
            <span>Tour Được Phân Công</span>
          </div>
          <span style={{ fontSize: "11px", background: "rgba(255,255,255,0.2)", padding: "2px 8px", borderRadius: "999px" }}>
            {count} Tour
          </span>
        </Link>

        <div style={{ fontSize: "11px", textTransform: "uppercase", color: "#64748b", fontWeight: 700, padding: "16px 12px 8px 12px" }}>
          Tài Khoản
        </div>

        <Link href="/account" className="admin-nav-link" style={{ color: "#94a3b8", display: "flex", alignItems: "center", gap: "10px" }}>
          <User size={18} />
          <span>Hồ Sơ Cá Nhân</span>
        </Link>
      </div>

      {/* Logout */}
      <div style={{ padding: "16px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <button
          type="button"
          onClick={handleLogout}
          style={{ width: "100%", padding: "10px", background: "rgba(239, 68, 68, 0.1)", color: "#f87171", border: "1px solid rgba(239, 68, 68, 0.2)", borderRadius: "8px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", fontSize: "13px", fontWeight: 600 }}
        >
          <LogOut size={16} /> Đăng Xuất HDV
        </button>
      </div>
    </aside>
  );
}