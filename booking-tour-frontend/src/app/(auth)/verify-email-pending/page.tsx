"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, Clock, RefreshCw, ArrowRight, CheckCircle2 } from "lucide-react";
import { authService } from "@/features/auth/services/authService";
import { getErrorMessage } from "@/lib/utils/error";

function VerifyEmailPendingContent() {
    const searchParams = useSearchParams();
    const email = searchParams.get("email") || "email của bạn";

    const [resending, setResending] = useState(false);
    const [countdown, setCountdown] = useState(0); // Đếm ngược 60 giây sau khi bấm gửi lại
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    // Bộ đếm ngược cooldown 60s
    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    // Xử lý gửi lại email
    const handleResendEmail = async () => {
        if (countdown > 0 || resending) return;

        try {
            setResending(true);
            setMessage(null);

            await authService.resendVerification(email);

            setMessage({
                type: "success",
                text: "Email xác thực mới đã được gửi vào hộp thư của bạn (Mailtrap)!",
            });
            setCountdown(60); // Bắt đầu đếm ngược 60s
        } catch (err: unknown) {
            setMessage({
                type: "error",
                text: getErrorMessage(err, "Gửi lại email thất bại. Vui lòng thử lại sau."),
            });
        } finally {
            setResending(false);
        }
    };

    return (
        <div
            style={{
                width: "100%",
                maxWidth: "480px",
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                padding: "40px 32px",
                boxShadow: "0 4px 20px rgba(0, 0, 0, 0.06)",
                textAlign: "center",
            }}
        >
            {/* Icon Hộp Thư */}
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
                <div
                    style={{
                        width: "64px",
                        height: "64px",
                        borderRadius: "50%",
                        backgroundColor: "#e6fffa",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                >
                    <Mail size={32} color="#0f766e" />
                </div>
            </div>

            {/* Tiêu đề & Địa chỉ email */}
            <h2 style={{ fontSize: "22px", fontWeight: "700", color: "#1e293b", marginBottom: "8px" }}>
                Xác Thực Tài Khoản
            </h2>
            <p style={{ fontSize: "14px", color: "#64748b", lineHeight: "1.6", margin: "0 0 20px 0" }}>
                Chúng tôi đã gửi một liên kết kích hoạt tài khoản đến: <br />
                <strong style={{ color: "#0f766e", wordBreak: "break-all" }}>{email}</strong>
            </p>

            {/* Khung thông báo Thời hạn Token */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    padding: "12px 16px",
                    marginBottom: "20px",
                    textAlign: "left",
                }}
            >
                <Clock size={20} color="#d97706" style={{ flexShrink: 0 }} />
                <div style={{ fontSize: "13px", color: "#475569" }}>
                    <strong>Thời hạn liên kết:</strong> Liên kết xác thực có hiệu lực trong vòng <strong>24 giờ</strong>.
                </div>
            </div>

            {/* Thông báo kết quả gửi lại */}
            {message && (
                <div
                    style={{
                        padding: "10px 14px",
                        borderRadius: "8px",
                        fontSize: "13px",
                        marginBottom: "16px",
                        backgroundColor: message.type === "success" ? "#f0fdf4" : "#fef2f2",
                        color: message.type === "success" ? "#16a34a" : "#dc2626",
                        border: `1px solid ${message.type === "success" ? "#bbf7d0" : "#fecaca"}`,
                    }}
                >
                    {message.text}
                </div>
            )}

            {/* Hướng dẫn thao tác */}
            <p style={{ fontSize: "13px", color: "#94a3b8", margin: "0 0 24px 0" }}>
                Vui lòng mở email (hộp thư Mailtrap) và bấm nút <strong>"Xác thực tài khoản"</strong> để hoàn tất.
            </p>

            {/* Các nút hành động */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {/* Nút Gửi lại email */}
                <button
                    onClick={handleResendEmail}
                    disabled={countdown > 0 || resending}
                    style={{
                        width: "100%",
                        padding: "12px",
                        backgroundColor: countdown > 0 ? "#f1f5f9" : "#ffffff",
                        color: countdown > 0 ? "#94a3b8" : "#0f766e",
                        border: "1px solid #0f766e",
                        borderRadius: "8px",
                        fontSize: "14px",
                        fontWeight: "600",
                        cursor: countdown > 0 || resending ? "not-allowed" : "pointer",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: "8px",
                    }}
                >
                    <RefreshCw size={16} style={{ animation: resending ? "spin 1s linear infinite" : "none" }} />
                    {countdown > 0
                        ? `Gửi lại sau (${countdown}s)`
                        : resending
                            ? "Đang gửi..."
                            : "Chưa nhận được? Gửi lại email"}
                </button>

                {/* Nút Đi đến Đăng nhập */}
                <Link
                    href="/login"
                    style={{
                        width: "100%",
                        padding: "12px",
                        backgroundColor: "#0f766e",
                        color: "#ffffff",
                        borderRadius: "8px",
                        fontSize: "14px",
                        fontWeight: "600",
                        textDecoration: "none",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: "8px",
                    }}
                >
                    <span>Đã xác thực xong? Đăng nhập ngay</span>
                    <ArrowRight size={16} />
                </Link>
            </div>
        </div>
    );
}

export default function VerifyEmailPendingPage() {
    return (
        <Suspense fallback={<div>Đang tải...</div>}>
            <VerifyEmailPendingContent />
        </Suspense>
    );
}