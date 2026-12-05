"use client";

import Link from "next/link";
import React, { type FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { UserPlus, User, Mail, Phone, Lock, Eye, EyeOff, AlertCircle } from "lucide-react";
import { authService } from "../services/authService";
import { authSession } from "@/lib/auth/session";
import { getErrorMessage } from "@/lib/utils/error";

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [formData, setFormData] = useState({
    fullName: "",
    email: searchParams.get("email") || "",
    phone: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (authSession.isAuthenticated()) {
      router.replace("/");
    }
  }, [router]);

  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) {
      setFormData((prev) => ({
        ...prev,
        email: emailParam,
      }));
    }
  }, [searchParams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (formData.fullName.trim().length > 255) {
      setError("Họ và tên không được vượt quá 255 ký tự!");
      return;
    }

    if (formData.email.trim().length > 255) {
      setError("Email không được vượt quá 255 ký tự!");
      return;
    }

    const phoneClean = formData.phone.trim();
    if (phoneClean) {
      const sanitizedPhone = phoneClean.replace(/[\s.-]/g, "");
      const vnPhoneRegex = /^(0|\+84)[35789][0-9]{8}$/;
      if (!vnPhoneRegex.test(sanitizedPhone)) {
        setError("Số điện thoại không hợp lệ! Vui lòng nhập số điện thoại Việt Nam (ví dụ: 0912345678).");
        return;
      }
      if (phoneClean.length > 20) {
        setError("Số điện thoại không được vượt quá 20 ký tự!");
        return;
      }
    }

    if (formData.password.length < 8) {
      setError("Mật khẩu phải có tối thiểu 8 ký tự!");
      return;
    }
    if (formData.password.length > 72) {
      setError("Mật khẩu không được vượt quá 72 ký tự!");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Mật khẩu xác nhận không trùng khớp!");
      return;
    }
    if (!formData.agreeTerms) {
      setError("Vui lòng đồng ý với Điều khoản dịch vụ để tiếp tục.");
      return;
    }

    setLoading(true);
    try {
      await authService.register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        password: formData.password,
      });

      router.push(`/verify-email-pending?email=${encodeURIComponent(formData.email.trim())}`);
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Đăng ký thất bại. Email có thể đã được sử dụng."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "460px",
        backgroundColor: "#ffffff",
        borderRadius: "20px",
        padding: "36px 32px",
        boxShadow: "0 10px 35px rgba(0, 0, 0, 0.05)",
        border: "1px solid #f1f5f9",
        textAlign: "center",
      }}
    >
      {/* Top Circular Icon */}
      <div style={{ display: "flex", justifyContent: "center", marginBottom: "14px" }}>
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
          <UserPlus size={24} color="#0f766e" />
        </div>
      </div>

      {/* Title & Subtitle */}
      <h2 style={{ fontSize: "24px", fontWeight: "800", color: "#1e293b", margin: "0 0 6px 0" }}>
        Đăng Ký Tài Khoản
      </h2>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 22px 0", lineHeight: "1.5" }}>
        Gia nhập BookingTour để nhận voucher 200.000đ cho chuyến đi đầu tiên
      </p>

      {error && (
        <div
          style={{
            padding: "10px 14px",
            backgroundColor: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#dc2626",
            borderRadius: "10px",
            fontSize: "13px",
            marginBottom: "16px",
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

      {/* Register Form */}
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px", textAlign: "left" }}>
        {/* Họ và tên */}
        <div>
          <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "5px" }}>
            Họ và tên <span style={{ color: "#ef4444" }}>*</span>
          </label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <User size={18} color="#94a3b8" style={{ position: "absolute", left: "12px" }} />
            <input
              type="text"
              name="fullName"
              required
              maxLength={255}
              placeholder="Ví dụ: Nguyễn Văn A"
              value={formData.fullName}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "10px 12px 10px 38px",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                fontSize: "14px",
                outline: "none",
                backgroundColor: "#ffffff",
              }}
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "5px" }}>
            Email <span style={{ color: "#ef4444" }}>*</span>
          </label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <Mail size={18} color="#94a3b8" style={{ position: "absolute", left: "12px" }} />
            <input
              type="email"
              name="email"
              required
              maxLength={255}
              placeholder="name@example.com"
              value={formData.email}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "10px 12px 10px 38px",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                fontSize: "14px",
                outline: "none",
                backgroundColor: "#ffffff",
              }}
            />
          </div>
        </div>

        {/* Số điện thoại */}
        <div>
          <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "5px" }}>
            Số điện thoại <span style={{ color: "#ef4444" }}>*</span>
          </label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <Phone size={18} color="#94a3b8" style={{ position: "absolute", left: "12px" }} />
            <input
              type="tel"
              name="phone"
              required
              maxLength={20}
              placeholder="0912 345 678"
              value={formData.phone}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "10px 12px 10px 38px",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                fontSize: "14px",
                outline: "none",
                backgroundColor: "#ffffff",
              }}
            />
          </div>
        </div>

        {/* Mật khẩu */}
        <div>
          <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "5px" }}>
            Mật khẩu <span style={{ color: "#ef4444" }}>*</span>
          </label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <Lock size={18} color="#94a3b8" style={{ position: "absolute", left: "12px" }} />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              required
              maxLength={72}
              placeholder="Tối thiểu 8 ký tự"
              value={formData.password}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "10px 40px 10px 38px",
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

        {/* Xác nhận mật khẩu */}
        <div>
          <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "5px" }}>
            Xác nhận mật khẩu <span style={{ color: "#ef4444" }}>*</span>
          </label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <Lock size={18} color="#94a3b8" style={{ position: "absolute", left: "12px" }} />
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              required
              maxLength={72}
              placeholder="Nhập lại mật khẩu"
              value={formData.confirmPassword}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "10px 40px 10px 38px",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                fontSize: "14px",
                outline: "none",
                backgroundColor: "#ffffff",
              }}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              style={{ position: "absolute", right: "12px", background: "none", border: "none", cursor: "pointer", color: "#94a3b8" }}
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Checkbox điều khoản */}
        <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", marginTop: "2px" }}>
          <input
            type="checkbox"
            name="agreeTerms"
            id="agreeTerms"
            checked={formData.agreeTerms}
            onChange={handleChange}
            style={{ marginTop: "3px", width: "16px", height: "16px", accentColor: "#0f766e", cursor: "pointer" }}
          />
          <label htmlFor="agreeTerms" style={{ fontSize: "12px", color: "#64748b", lineHeight: "1.4", cursor: "pointer" }}>
            Tôi đồng ý với{" "}
            <span style={{ color: "#0f766e", textDecoration: "underline" }}>Điều khoản dịch vụ</span> và{" "}
            <span style={{ color: "#0f766e", textDecoration: "underline" }}>Chính sách bảo mật</span> của BookingTour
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
          <UserPlus size={18} />
          {loading ? "Đang đăng ký..." : "Đăng Ký Tài Khoản"}
        </button>
      </form>

      {/* Footer */}
      <p style={{ fontSize: "13.5px", color: "#64748b", marginTop: "20px", marginBottom: 0 }}>
        Đã có tài khoản?{" "}
        <Link href="/login" style={{ color: "#0f766e", fontWeight: "700", textDecoration: "none" }}>
          Đăng nhập ngay
        </Link>
      </p>
    </div>
  );
}
