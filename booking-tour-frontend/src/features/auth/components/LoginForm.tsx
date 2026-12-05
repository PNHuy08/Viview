"use client";

import Link from "next/link";
import React, { type FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";
import { authService } from "../services/authService";
import { authSession } from "@/lib/auth/session";
import { getErrorMessage } from "@/lib/utils/error";
import { getDefaultRouteByRole } from "@/lib/auth/roleRedirect";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await authService.login({ email, password });
      authSession.save(data);

      let currentUser = data.user;
      if (!currentUser) {
        currentUser = await authService.getCurrentUser();
        authSession.setUser(currentUser);
      }

      const redirectUrl = searchParams.get("redirect");
      const targetUrl = redirectUrl || getDefaultRouteByRole(currentUser?.role);

      router.push(targetUrl);
      router.refresh();
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Đăng nhập thất bại. Vui lòng kiểm tra lại email hoặc mật khẩu."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "440px",
        backgroundColor: "#ffffff",
        borderRadius: "20px",
        padding: "40px 36px",
        boxShadow: "0 10px 35px rgba(0, 0, 0, 0.05)",
        border: "1px solid #f1f5f9",
        textAlign: "center",
      }}
    >
      {/* Top Circular Icon */}
      <div style={{ display: "flex", justifyContent: "center", marginBottom: "16px" }}>
        <div
          style={{
            width: "50px",
            height: "50px",
            borderRadius: "50%",
            backgroundColor: "#e6fffa",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <LogIn size={24} color="#0f766e" />
        </div>
      </div>

      {/* Title & Subtitle */}
      <h2 style={{ fontSize: "24px", fontWeight: "800", color: "#1e293b", margin: "0 0 6px 0" }}>
        Chào Mừng Trở Lại
      </h2>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 26px 0", lineHeight: "1.5" }}>
        Đăng nhập để quản lý lịch trình và nhận ưu đãi riêng của bạn
      </p>

      {searchParams.get("reason") === "password-changed" && (
        <div
          role="status"
          style={{
            padding: "10px 14px",
            backgroundColor: "#f0fdf4",
            border: "1px solid #bbf7d0",
            color: "#166534",
            borderRadius: "10px",
            fontSize: "13px",
            marginBottom: "18px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            textAlign: "left",
          }}
        >
          <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
          <span>Đổi mật khẩu thành công. Vui lòng đăng nhập lại bằng mật khẩu mới.</span>
        </div>
      )}

      {error && (
        <div
          style={{
            padding: "10px 14px",
            backgroundColor: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#dc2626",
            borderRadius: "10px",
            fontSize: "13px",
            marginBottom: "18px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            textAlign: "left",
          }}
        >
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {/* Login Form */}
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px", textAlign: "left" }}>
        {/* Email */}
        <div>
          <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
            Email <span style={{ color: "#ef4444" }}>*</span>
          </label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <Mail size={18} color="#94a3b8" style={{ position: "absolute", left: "12px" }} />
            <input
              type="email"
              required
              placeholder="Nhập địa chỉ email của bạn..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: "100%",
                padding: "11px 12px 11px 38px",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                fontSize: "14px",
                outline: "none",
                backgroundColor: "#ffffff",
              }}
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
            <label style={{ fontSize: "13px", fontWeight: "600", color: "#334155" }}>
              Mật khẩu <span style={{ color: "#ef4444" }}>*</span>
            </label>
            <Link href="/forgot-password" style={{ fontSize: "12.5px", color: "#0f766e", fontWeight: "600", textDecoration: "none" }}>
              Quên mật khẩu?
            </Link>
          </div>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <Lock size={18} color="#94a3b8" style={{ position: "absolute", left: "12px" }} />
            <input
              type={showPassword ? "text" : "password"}
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "11px 40px 11px 38px",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                fontSize: "14px",
                outline: "none",
                backgroundColor: "#ffffff",
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{ position: "absolute", right: "12px", background: "none", border: "none", cursor: "pointer", color: "#94a3b8" }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Remember Me Checkbox */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <input
            type="checkbox"
            id="rememberMe"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            style={{ width: "16px", height: "16px", accentColor: "#0f766e", cursor: "pointer" }}
          />
          <label htmlFor="rememberMe" style={{ fontSize: "13px", color: "#334155", fontWeight: "500", cursor: "pointer" }}>
            Ghi nhớ đăng nhập
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          style={{
            marginTop: "6px",
            width: "100%",
            padding: "12px",
            backgroundColor: "#0f766e",
            color: "#ffffff",
            border: "none",
            borderRadius: "10px",
            fontSize: "15px",
            fontWeight: "700",
            cursor: loading ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            transition: "background-color 0.2s",
          }}
        >
          <LogIn size={18} />
          {loading ? "Đang đăng nhập..." : "Đăng Nhập"}
        </button>
      </form>

      {/* Footer */}
      <p style={{ fontSize: "13.5px", color: "#64748b", marginTop: "24px", marginBottom: 0 }}>
        Chưa có tài khoản?{" "}
        <Link href="/register" style={{ color: "#0f766e", fontWeight: "700", textDecoration: "none" }}>
          Tạo tài khoản mới
        </Link>
      </p>
    </div>
  );
}
