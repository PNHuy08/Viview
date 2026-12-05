"use client";

import React, { useEffect, useState, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { authService } from "@/features/auth/services/authService";
import { authSession } from "@/lib/auth/session";
import { getErrorMessage } from "@/lib/utils/error";
import { getDefaultRouteByRole } from "@/lib/auth/roleRedirect";

function VerifyEmailContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get("token");

    const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
    const [message, setMessage] = useState("Đang xác thực tài khoản của bạn...");
    const [countdown, setCountdown] = useState(3);
    const [targetUrl, setTargetUrl] = useState("/");

    // Dùng ref để ngăn React StrictMode gọi 2 lần
    const calledRef = useRef(false);

    useEffect(() => {
        if (!token) {
            setStatus("error");
            setMessage("Không tìm thấy mã xác thực (token) trong liên kết.");
            return;
        }

        if (calledRef.current) return;
        calledRef.current = true;

        // Gọi API Backend kích hoạt tài khoản
        authService
            .verifyEmail(token)
            .then((res) => {
                if (res && res.accessToken) {
                    authSession.save(res);
                }
                const destination = getDefaultRouteByRole(res?.user?.role);
                setTargetUrl(destination);
                setStatus("success");
                setMessage("Kích hoạt tài khoản thành công! Bạn đã được tự động đăng nhập.");
            })
            .catch((err: unknown) => {
                const errorText = getErrorMessage(err, "");
                // Nếu token báo đã sử dụng (do đã kích hoạt trước đó) -> Vẫn hiển thị thành công
                if (errorText.includes("đã được sử dụng") || errorText.includes("used")) {
                    setStatus("success");
                    setMessage("Tài khoản của bạn đã được kích hoạt thành công!");
                    setTargetUrl("/login");
                } else {
                    setStatus("error");
                    setMessage(errorText || "Xác thực thất bại hoặc liên kết đã hết hạn.");
                }
            });
    }, [token]);

    // Tự động chuyển hướng theo targetUrl khi thành công
    useEffect(() => {
        if (status !== "success") return;
        if (countdown > 0) {
            const timer = setTimeout(() => {
                setCountdown((prev) => prev - 1);
            }, 1000);
            return () => clearTimeout(timer);
        }
        // Khi countdown về 0 -> Chuyển trang đích
        if (countdown === 0) {
            router.push(targetUrl);
            router.refresh();
        }
    }, [status, countdown, targetUrl, router]);

    return (
        <div
            style={{
                width: "100%",
                maxWidth: "460px",
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                padding: "40px 32px",
                boxShadow: "0 4px 20px rgba(0, 0, 0, 0.06)",
                textAlign: "center",
            }}
        >
            {/* 1. Trạng thái Đang xử lý */}
            {status === "loading" && (
                <div>
                    <Loader2 size={48} color="#0f766e" style={{ animation: "spin 1s linear infinite", margin: "0 auto 16px" }} />
                    <h2 style={{ fontSize: "20px", fontWeight: "700", color: "#1e293b", marginBottom: "8px" }}>
                        Đang Xác Thực Tài Khoản
                    </h2>
                    <p style={{ fontSize: "14px", color: "#64748b" }}>{message}</p>
                </div>
            )}

            {/* 2. Trạng thái Thành công */}
            {status === "success" && (
                <div>
                    <CheckCircle2 size={56} color="#16a34a" style={{ margin: "0 auto 16px" }} />
                    <h2 style={{ fontSize: "20px", fontWeight: "700", color: "#1e293b", marginBottom: "8px" }}>
                        Kích Hoạt Thành Công!
                    </h2>
                    <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "20px" }}>
                        {message} <br />
                        Hệ thống sẽ tự động chuyển hướng sau <strong>{countdown}</strong> giây...
                    </p>
                    <Link
                        href={targetUrl}
                        style={{
                            display: "inline-block",
                            width: "100%",
                            padding: "12px",
                            backgroundColor: "#0f766e",
                            color: "#ffffff",
                            borderRadius: "8px",
                            fontWeight: "600",
                            textDecoration: "none",
                            fontSize: "14px",
                        }}
                    >
                        Tiếp Tục Ngay
                    </Link>
                </div>
            )}

            {/* 3. Trạng thái Thất bại */}
            {status === "error" && (
                <div>
                    <XCircle size={56} color="#dc2626" style={{ margin: "0 auto 16px" }} />
                    <h2 style={{ fontSize: "20px", fontWeight: "700", color: "#1e293b", marginBottom: "8px" }}>
                        Xác Thực Thất Bại
                    </h2>
                    <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "24px" }}>{message}</p>
                    <Link
                        href="/register"
                        style={{
                            display: "inline-block",
                            padding: "12px",
                            backgroundColor: "#0f766e",
                            color: "#ffffff",
                            borderRadius: "8px",
                            fontWeight: "600",
                            textDecoration: "none",
                            fontSize: "14px",
                        }}
                    >
                        Đăng Ký Lại
                    </Link>
                </div>
            )}
        </div>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={<div>Đang tải...</div>}>
            <VerifyEmailContent />
        </Suspense>
    );
}