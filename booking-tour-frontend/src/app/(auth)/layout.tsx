import React from "react";
import Link from "next/link";
import { Compass } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8fafc", display: "flex", flexDirection: "column" }}>
      {/* Top Header */}
      <header
        style={{
          height: "72px",
          backgroundColor: "#ffffff",
          borderBottom: "1px solid #f1f5f9",
          display: "flex",
          alignItems: "center",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            width: "100%",
            margin: "0 auto",
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Logo */}
          <Link
            href="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              textDecoration: "none",
              color: "#0f766e",
              fontSize: "22px",
              fontWeight: "800",
            }}
          >
            <div
              style={{
                width: "34px",
                height: "34px",
                borderRadius: "50%",
                backgroundColor: "#f59e0b",
                color: "#ffffff",
                display: "grid",
                placeItems: "center",
              }}
            >
              <Compass size={20} />
            </div>
            <span>BookingTour</span>
          </Link>

          {/* Action Buttons */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Link
              href="/login"
              style={{
                padding: "8px 18px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                fontSize: "14px",
                fontWeight: "600",
                color: "#334155",
                textDecoration: "none",
              }}
            >
              Đăng nhập
            </Link>
            <Link
              href="/register"
              style={{
                padding: "8px 18px",
                borderRadius: "8px",
                backgroundColor: "#0f766e",
                color: "#ffffff",
                fontSize: "14px",
                fontWeight: "600",
                textDecoration: "none",
              }}
            >
              Đăng ký
            </Link>
          </div>
        </div>
      </header>

      {/* Centered Auth Card Container */}
      <main
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 20px",
        }}
      >
        {children}
      </main>
    </div>
  );
}
