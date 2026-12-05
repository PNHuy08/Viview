"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Key, Eye, EyeOff, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { authService } from "@/features/auth/services/authService";
import { getErrorMessage } from "@/lib/utils/error";

function ResetPasswordContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const tokenFromUrl = searchParams.get("token") || "";

    const [token, setToken] = useState(tokenFromUrl);
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage("");

        if (!token.trim()) {
            setErrorMessage("Vui lòng nhập mã Token xác thực đặt lại mật khẩu.");
            return;
        }
        if (password.length < 8) {
            setErrorMessage("Mật khẩu mới phải có tối thiểu 8 ký tự theo quy định bảo mật.");
            return;
        }
        if (password !== confirmPassword) {
            setErrorMessage("Mật khẩu xác nhận không trùng khớp!");
            return;
        }

        try {
            setLoading(true);
            await authService.resetPassword(token.trim(), password);
            setIsSuccess(true);
            setTimeout(() => router.push("/login"), 2500);
        } catch (err: unknown) {
            setErrorMessage(getErrorMessage(err, "Đặt lại mật khẩu thất bại. Mã Token có thể đã hết hạn hoặc không đúng."));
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
            <h2 style={{ textAlign: "center", fontSize: "22px", fontWeight: "700", color: "#1e293b", marginBottom: "6px" }}>
                Đặt Lại Mật Khẩu
            </h2>

            {isSuccess ? (
                <div style={{ textAlign: "center", padding: "20px 0" }}>
                    <CheckCircle2 size={56} color="#16a34a" style={{ margin: "0 auto 16px" }} />
                    <h3 style={{ fontSize: "18px", fontWeight: "600", color: "#16a34a", marginBottom: "8px" }}>
                        Đổi mật khẩu thành công!
                    </h3>
                    <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "20px" }}>
                        Đang chuyển hướng sang trang Đăng nhập...
                    </p>
                    <Link
                        href="/login"
                        style={{
                            padding: "10px 20px",
                            backgroundColor: "#0f766e",
                            color: "#fff",
                            borderRadius: "8px",
                            textDecoration: "none",
                            fontSize: "14px",
                            fontWeight: "600",
                        }}
                    >
                        Đăng nhập ngay
                    </Link>
                </div>
            ) : (
                <>
                    <p style={{ textAlign: "center", fontSize: "13px", color: "#64748b", marginBottom: "24px" }}>
                        Nhập mã Token và thiết lập mật khẩu mới cho tài khoản
                    </p>

                    {errorMessage && (
                        <div style={{ padding: "10px", backgroundColor: "#fef2f2", color: "#dc2626", borderRadius: "8px", fontSize: "13px", marginBottom: "16px", display: "flex", gap: "8px" }}>
                            <AlertCircle size={16} />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                        {/* Ô nhập mã Token (nếu không có sẵn trên query params) */}
                        <div>
                            <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                                Mã Token xác thực <span style={{ color: "#ef4444" }}>*</span>
                            </label>
                            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                                <Key size={18} color="#94a3b8" style={{ position: "absolute", left: "12px" }} />
                                <input
                                    type="text"
                                    required
                                    placeholder="Nhập mã token đặt lại mật khẩu"
                                    value={token}
                                    onChange={(e) => setToken(e.target.value)}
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

                        {/* Mật khẩu mới */}
                        <div>
                            <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                                Mật khẩu mới <span style={{ color: "#ef4444" }}>*</span>
                            </label>
                            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                                <Lock size={18} color="#94a3b8" style={{ position: "absolute", left: "12px" }} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    placeholder="Tối thiểu 8 ký tự"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    style={{
                                        width: "100%",
                                        padding: "10px 40px 10px 38px",
                                        borderRadius: "8px",
                                        border: "1px solid #cbd5e1",
                                        fontSize: "14px",
                                        outline: "none",
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{ position: "absolute", right: "12px", background: "none", border: "none", cursor: "pointer" }}
                                >
                                    {showPassword ? <EyeOff size={18} color="#94a3b8" /> : <Eye size={18} color="#94a3b8" />}
                                </button>
                            </div>
                        </div>

                        {/* Xác nhận mật khẩu mới */}
                        <div>
                            <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                                Xác nhận mật khẩu mới <span style={{ color: "#ef4444" }}>*</span>
                            </label>
                            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                                <Lock size={18} color="#94a3b8" style={{ position: "absolute", left: "12px" }} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    placeholder="Nhập lại mật khẩu mới"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    style={{
                                        width: "100%",
                                        padding: "10px 40px 10px 38px",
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
                                marginTop: "8px",
                                padding: "12px",
                                backgroundColor: "#0f766e",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "8px",
                                fontSize: "15px",
                                fontWeight: "600",
                                cursor: loading ? "not-allowed" : "pointer",
                            }}
                        >
                            {loading ? "Đang xử lý..." : "Cập Nhật Mật Khẩu"}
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

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<div style={{ textAlign: "center", padding: "40px" }}>Đang tải...</div>}>
            <ResetPasswordContent />
        </Suspense>
    );
}