"use client";

import React from "react";
import Link from "next/link";
import { Search, ArrowLeft } from "lucide-react";
import { authSession } from "@/lib/auth/session";

interface Props {
    searchKeyword: string;
    onSearchChange: (keyword: string) => void;
}

export default function GuideHeader({ searchKeyword, onSearchChange }: Props) {
    const user = authSession.user();

    return (
        <header style={{ height: "64px", background: "#ffffff", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", position: "sticky", top: 0, zIndex: 50 }}>
            {/* Search Bar */}
            <div style={{ display: "flex", alignItems: "center", gap: "10px", width: "360px", background: "#f1f5f9", padding: "8px 14px", borderRadius: "8px" }}>
                <Search size={16} color="#64748b" />
                <input
                    type="text"
                    placeholder="Tìm theo tên tour, mã chuyến..."
                    value={searchKeyword}
                    onChange={(e) => onSearchChange(e.target.value)}
                    style={{ border: "none", background: "none", outline: "none", width: "100%", fontSize: "13px", color: "#0f172a" }}
                />
            </div>

            {/* Right Controls */}
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <Link
                    href="/"
                    className="admin-btn admin-btn-secondary"
                    style={{ fontSize: "13px", padding: "6px 14px", display: "flex", alignItems: "center", gap: "6px" }}
                >
                    <ArrowLeft size={14} /> Về Trang Chủ Khách Hàng
                </Link>

                <div style={{ display: "flex", alignItems: "center", gap: "10px", paddingLeft: "12px", borderLeft: "1px solid #e2e8f0" }}>
                    <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#0284c7", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "13px" }}>
                        {user?.fullName?.charAt(0) || "G"}
                    </div>
                    <div style={{ fontSize: "13px", fontWeight: 600, color: "#0f172a" }}>
                        {user?.fullName || "Hướng Dẫn Viên"}
                    </div>
                    <span style={{ fontSize: "11px", fontWeight: 700, background: "#fef3c7", color: "#b45309", padding: "2px 6px", borderRadius: "4px" }}>
                        HDV
                    </span>
                </div>
            </div>
        </header>
    );
}