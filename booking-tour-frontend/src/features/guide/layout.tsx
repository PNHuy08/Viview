"use client";

import React from "react";
import AuthGuard from "@/features/auth/components/AuthGuard";
import GuideSidebar from "@/features/guide/components/GuideSidebar";

export default function GuideLayout({ children }: { children: React.ReactNode }) {
    return (
        <AuthGuard allowedRoles={["TOUR_GUIDE", "ADMIN"]}>
            <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
                <GuideSidebar />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
                    {children}
                </div>
            </div>
        </AuthGuard>
    );
}