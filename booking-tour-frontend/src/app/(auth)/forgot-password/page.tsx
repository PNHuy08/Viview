"use client";

import React, { useState } from "react";
import Link from "next/link";
import { KeyRound, Mail, ArrowLeft, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import { authService } from "@/features/auth/services/authService";
import { getErrorMessage } from "@/lib/utils/error";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage("");

        try {
            setLoading(true);
            await authService.forgotPassword(email);
            setIsSubmitted(true);
        } catch (err: unknown) {
            setErrorMessage(getErrorMessage(err, "Yêu cầu thất bại. Vui lòng thử lại."));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                width: "100%",
                maxWidth: "460px",
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                padding: "36px 32px",
                boxShadow: "0 4px 20px rgba(0, 0, 0, 0.06)",
                border: "1px solid #f1f5f9",
            }}
        >
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "16px" }}>
                <div
                    style={{
                        width: "52px",
                        height: "52px",
                        borderRadius: "50%",
                        backgroundColor: "#f0fdfa",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        border: "2px solid #ccfbf1",
                    }}
                >
                    <KeyRound size={26} color="#0f766e" />
                </div>
            </div>

            <h2 style={{ textAlign: "center", fontSize: "22px", fontWeight: "700", color: "#1e293b", margin: "0 0 6px 0" }}>
                Quên Mật Khẩu
            </h2>

            {isSubmitted ? (
                <div style={{ textAlign: "center", marginTop: "16px" }}>
                    <CheckCircle2 size={48} color="#16a34a" style={{ margin: "0 auto 12px" }} />
                    <p style={{ fontSize: "14px", color: "#334155", lineHeight: "1.6" }}>
                        Yêu cầu đặt lại mật khẩu cho tài khoản <strong>{email}</strong> đã được ghi nhận.
                    </p>
                    <p style={{ fontSize: "13px", color: "#64748b", marginTop: "8px" }}>
                        Nếu email tồn tại trong hệ thống, mã token đặt lại mật khẩu đã được tạo thành công.
                    </p>

                    <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "24px" }}>
                        <Link
                            href="/reset-password"
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "8px",
                                padding: "12px",
                                backgroundColor: "#0f766e",
                                color: "#ffffff",
                                borderRadius: "8px",
                                textDecoration: "none",
                                fontSize: "14px",
                                fontWeight: "600",
                            }}
                        >
                            Đến trang Đặt lại mật khẩu <ArrowRight size={16} />
                        </Link>
                        <Link
                            href="/login"
                            style={{
                                color: "#64748b",
                                textDecoration: "none",
                                fontSize: "13px",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "6px",
                                marginTop: "6px",
                            }}
                        >
                            <ArrowLeft size={16} /> Quay lại Đăng nhập
                        </Link>
                    </div>
                </div>
            ) : (
                <>
                    <p style={{ textAlign: "center", fontSize: "13px", color: "#64748b", margin: "0 0 24px 0" }}>
                        Nhập email đăng ký của bạn để yêu cầu tạo mã đặt lại mật khẩu
                    </p>

                    {errorMessage && (
                        <div style={{ padding: "10px", backgroundColor: "#fef2f2", color: "#dc2626", borderRadius: "8px", fontSize: "13px", marginBottom: "16px", display: "flex", gap: "8px" }}>
                            <AlertCircle size={16} />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                        <div>
                            <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                                Địa chỉ Email <span style={{ color: "#ef4444" }}>*</span>
                            </label>
                            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                                <Mail size={18} color="#94a3b8" style={{ position: "absolute", left: "12px" }} />
                                <input
                                    type="email"
                                    required
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    style={{
                                        width: "100%",
                                        padding: "10px 12px 10px 38px",
                                        borderRadius: "8px",
                                        border: "1px solid #cbd5e1",
                                        fontSize: "14px",
                                        outline: "none",
                                    }}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                padding: "12px",
                                backgroundColor: "#0f766e",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "8px",
                                fontSize: "14px",
                                fontWeight: "600",
                                cursor: loading ? "not-allowed" : "pointer",
                            }}
                        >
                            {loading ? "Đang gửi yêu cầu..." : "Gửi yêu cầu đặt lại mật khẩu"}
                        </button>
                    </form>

                    <p style={{ textAlign: "center", marginTop: "24px", fontSize: "13px" }}>
                        <Link href="/login" style={{ color: "#64748b", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                            <ArrowLeft size={16} /> Quay lại Đăng nhập
                        </Link>
                    </p>
                </>
            )}
        </div>
    );
}