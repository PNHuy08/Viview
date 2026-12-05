"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { bookingService } from "@/features/bookings/services/bookingService";
import { authSession } from "@/lib/auth/session";
import type { Booking } from "@/features/bookings/types/booking";
import { PERMISSIONS } from "@/lib/auth/permissions";
import Link from "next/link";
import { ArrowRight, CheckCircle, CheckCircle2, ChevronRight, FileText, Headphones, Home, Lock, Zap } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { formatDateVietnamese, formatMoney } from "@/lib/utils/money";

const PAID_STATUSES: string[] = ["PAID", "CONFIRMED"];
const POLL_INTERVAL_MS = 3000;

// formatMoney, formatDateVietnamese giữ nguyên

export default function PaymentDetail({ paymentId }: { paymentId?: number }) {
  const canViewOwnPayments = authSession.hasPermission(PERMISSIONS.PAYMENT_VIEW_OWN);
  const canCreateOwnPayments = authSession.hasPermission(PERMISSIONS.PAYMENT_CREATE_OWN);
  const searchParams = useSearchParams();
  const urlBookingId = Number(searchParams.get("bookingId")) || undefined;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [checkoutData, setCheckoutData] = useState<any>(null);
  const [loaded, setLoaded] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  // bookingId: ưu tiên từ sessionStorage, dự phòng từ URL (tab mới có thể không có storage)
  const bookingId: number | undefined = checkoutData?.bookingId ?? urlBookingId;
  const checkoutUrl: string | undefined = checkoutData?.checkoutUrl;
  const expiresAt: number | undefined = checkoutData?.expiresAt; // epoch seconds

  // 1. Đọc context do BookingForm lưu
  useEffect(() => {
    const rawSaved = sessionStorage.getItem("lastBookingCheckout");
    if (rawSaved) {
      try {
        const parsed = JSON.parse(rawSaved);
        setCheckoutData(parsed);

        if (parsed.bookingId && canViewOwnPayments) {
          bookingService.detail(parsed.bookingId).then(setBooking).catch(() => {});
        }
      } catch {}
    }
    setLoaded(true);
  }, [paymentId, canViewOwnPayments]);

  // 2. Tải booking theo bookingId
  useEffect(() => {
    if (!bookingId || !canViewOwnPayments) return;

    bookingService.detail(bookingId).then(setBooking).catch(() => {});
  }, [bookingId, canViewOwnPayments]);

  // 3. Đếm ngược theo hạn thật của Stripe Checkout Session
  useEffect(() => {
    if (!expiresAt) return;
    const tick = () =>
      setTimeLeft(Math.max(0, expiresAt - Math.floor(Date.now() / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  const expired = timeLeft === 0;
  const minutes = String(Math.floor((timeLeft ?? 0) / 60)).padStart(2, "0");
  const seconds = String((timeLeft ?? 0) % 60).padStart(2, "0");

  // 4. Hàm kiểm tra trạng thái booking, dùng chung cho polling và tín hiệu từ tab khác
  const checkNow = useCallback(async () => {
    if (!bookingId || !canViewOwnPayments) return false;

    try {
      const b = await bookingService.detail(bookingId);
      setBooking(b);

      if (PAID_STATUSES.includes(String(b.status))) {
        setPaymentSuccess(true);
        return true;
      }
    } catch {}

    return false;
  }, [bookingId, canViewOwnPayments]);

  // 5. Poll định kỳ (dự phòng, và cho trường hợp quét QR bằng điện thoại)
  useEffect(() => {
    if (!bookingId || !canViewOwnPayments || paymentSuccess || expired) {
      return;
    }

    const timer = setInterval(checkNow, POLL_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [
    bookingId,
    canViewOwnPayments,
    paymentSuccess,
    expired,
    checkNow,
  ]);

  // 6. Nhận tín hiệu từ tab processing: xác nhận ngay, thử lại tối đa 6 lần
  //    vì webhook có thể đến chậm hơn redirect
  useEffect(() => {
    const ch = new BroadcastChannel("payment");
    let alive = true;

    ch.onmessage = async (e) => {
      if (e.data?.type !== "PAYMENT_RETURNED") return;
      for (let i = 0; i < 6 && alive; i++) {
        if (await checkNow()) return;
        await new Promise((r) => setTimeout(r, 1000));
      }
    };

    return () => {
      alive = false;
      ch.close();
    };
  }, [checkNow]);

  // 7. Dữ liệu hiển thị
  const targetBookingId = booking?.id ?? bookingId ?? 0;
  const bookingCode = `BK-${String(targetBookingId).padStart(6, "0")}`;
  const tourTitle = checkoutData?.tour?.title ?? "";
  const departureDate: string | undefined = checkoutData?.departure?.startAt;
  const totalAmount = booking?.totalPrice ?? checkoutData?.totalPrice ?? 0;
  const bookerName = checkoutData?.contactName || authSession.user()?.fullName || "";
  const bookerPhone = checkoutData?.contactPhone || authSession.user()?.phone || "";

  const guestCountText = useMemo(() => {
    const src = checkoutData ?? booking;
    if (!src) return "";
    const child = src.childQuantity || 0;
    const adult = Math.max(0, src.ticketQuantity - child);
    return child > 0 ? `${adult} Người lớn, ${child} Trẻ em` : `${adult} Người lớn`;
  }, [checkoutData, booking]);

  if (!canCreateOwnPayments && !canViewOwnPayments) {
    return <div className="error">Bạn không có quyền xem hoặc tạo thanh toán cho booking của mình.</div>;
  }

  // return (...) giữ nguyên
  return (
    <div style={{ maxWidth: "1140px", margin: "0 auto", padding: "16px 8px 60px" }}>
      {/* Breadcrumb */}
      <nav style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#64748b", marginBottom: "20px" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "4px", color: "#64748b", textDecoration: "none" }}>
          <Home size={14} /> Trang chủ
        </Link>
        <ChevronRight size={13} color="#94a3b8" />
        <Link href="/bookings" style={{ color: "#64748b", textDecoration: "none" }}>
          Đặt tour
        </Link>
        <ChevronRight size={13} color="#94a3b8" />
        <span style={{ color: "#0f172a", fontWeight: "600" }}>Cổng thanh toán trực tuyến</span>
      </nav>

      {/* Main Title */}
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <h1 style={{ fontSize: "32px", fontWeight: "900", color: "#0f172a", margin: "0 0 8px 0", letterSpacing: "-0.5px" }}>
          Thanh Toán Đơn Đặt Tour
        </h1>
        <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>
          Quét mã QR bằng điện thoại để thanh toán an toàn qua Stripe, hệ thống sẽ tự xác nhận vé cho bạn
        </p>
      </div>

      {/* Countdown Alert Banner */}
      {timeLeft !== null && (
        <>
          <div
            style={{
              backgroundColor: "#fef9c3",
              border: "1px solid #fef08a",
              borderRadius: "14px",
              padding: "12px 16px",
              textAlign: "center",
              maxWidth: "680px",
              margin: "0 auto 12px auto",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", color: "#854d0e", fontWeight: "700", fontSize: "15px" }}>
              <Zap size={18} fill="#d97706" color="#d97706" />
              <span>Thời gian giữ chỗ còn lại:</span>
              <span style={{ fontSize: "18px", fontWeight: "900", color: "#78350f", marginLeft: "4px" }}>
                {minutes} : {seconds}
              </span>
            </div>
          </div>

          <p style={{ textAlign: "center", fontSize: "12px", color: "#64748b", margin: "0 0 28px 0" }}>
            Vui lòng hoàn tất thanh toán trước khi hết thời gian giữ chỗ. Quá thời gian, phiên thanh toán sẽ tự động bị hủy.
          </p>
        </>
      )}

      {/* 2-Column Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "24px" }} className="lg:grid-cols-[1fr_390px]">
        {/* LEFT COLUMN: Stripe QR Card */}
        <div
          style={{
            backgroundColor: "#ffffff",
            borderRadius: "24px",
            border: "2px dashed #99f6e4",
            padding: "32px 24px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
          }}
        >
          <div
            style={{
              backgroundColor: "#ecfdf5",
              color: "#0f766e",
              border: "1px solid #99f6e4",
              borderRadius: "24px",
              padding: "6px 16px",
              fontSize: "12px",
              fontWeight: "800",
              letterSpacing: "0.5px",
              marginBottom: "20px",
            }}
          >
            THANH TOÁN AN TOÀN QUA STRIPE
          </div>

          {!loaded ? (
            <p style={{ color: "#64748b", fontSize: "14px" }}>Đang tải...</p>
          ) : !checkoutUrl ? (
            <p style={{ color: "#b91c1c", fontSize: "14px", textAlign: "center" }}>
              Không tìm thấy phiên thanh toán. Vui lòng{" "}
              <Link href="/tours" style={{ color: "#0f766e", fontWeight: 700 }}>
                đặt lại tour
              </Link>
              .
            </p>
          ) : expired ? (
            <p style={{ color: "#b91c1c", fontSize: "14px", textAlign: "center" }}>
              Phiên thanh toán đã hết hạn. Vui lòng{" "}
              <Link href="/tours" style={{ color: "#0f766e", fontWeight: 700 }}>
                đặt lại tour
              </Link>
              .
            </p>
          ) : (
            <>
              <div
                style={{
                  padding: "16px",
                  backgroundColor: "#ffffff",
                  borderRadius: "16px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 4px 14px rgba(0,0,0,0.05)",
                  marginBottom: "16px",
                }}
              >
                <QRCodeSVG value={checkoutUrl} size={220} level="M" marginSize={2} />
              </div>

              <p style={{ fontSize: "12px", color: "#64748b", textAlign: "center", margin: "0 0 12px 0", maxWidth: "340px", lineHeight: "1.5" }}>
                Dùng camera điện thoại quét mã để mở trang thanh toán của Stripe
              </p>

          <button
            type="button"
            onClick={() => window.open(checkoutUrl, "_blank")} // không noopener: copy sessionStorage, và tab tự đóng được
            style={{ color: "#0f766e", fontWeight: 700, fontSize: "13px", background: "none", border: "none", cursor: "pointer" }}
          >
            Đang dùng điện thoại? Mở trang thanh toán tại đây
          </button>
            </>
          )}
        </div>

        {/* RIGHT COLUMN: Order Summary & Status */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Card 1: Chi Tiết Đơn Hàng */}
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              border: "1px solid #e2e8f0",
              padding: "24px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "16px", fontWeight: "800", color: "#0f172a", marginBottom: "18px" }}>
              <FileText size={18} color="#0f766e" />
              <span>Chi Tiết Đơn Hàng</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "13px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "#64748b" }}>Mã booking:</span>
                <span
                  style={{
                    backgroundColor: "#ecfdf5",
                    color: "#0f766e",
                    border: "1px solid #a7f3d0",
                    fontSize: "12px",
                    fontWeight: "800",
                    padding: "2px 8px",
                    borderRadius: "6px",
                  }}
                >
                  {bookingCode}
                </span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px" }}>
                <span style={{ color: "#64748b", whiteSpace: "nowrap" }}>Tên tour:</span>
                <strong style={{ color: "#0f172a", textAlign: "right", lineHeight: "1.4" }}>
                  {tourTitle}
                </strong>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "#64748b" }}>Ngày khởi hành:</span>
                <strong style={{ color: "#0f172a" }}>
                  {formatDateVietnamese(departureDate)}
                </strong>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "#64748b" }}>Số lượng khách:</span>
                <strong style={{ color: "#0f172a" }}>{guestCountText}</strong>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "#64748b" }}>Người đặt:</span>
                <strong style={{ color: "#0f172a" }}>
                  {bookerName} ({bookerPhone})
                </strong>
              </div>
            </div>

            <div style={{ borderTop: "1px dashed #e2e8f0", margin: "16px 0" }} />

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "14px", fontWeight: "700", color: "#0f172a" }}>
                Tổng tiền thanh toán:
              </span>
              <span style={{ fontSize: "22px", fontWeight: "900", color: "#0f766e", letterSpacing: "-0.5px" }}>
                {formatMoney(totalAmount)}
              </span>
            </div>
          </div>

          {/* Card 2: Trạng thái thanh toán */}
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              border: "1px solid #e2e8f0",
              padding: "24px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "16px", fontWeight: "800", color: "#0f172a", marginBottom: "10px" }}>
              <CheckCircle size={18} color="#0f766e" />
              <span>Trạng Thái Thanh Toán</span>
            </div>

            <p style={{ fontSize: "12px", color: "#64748b", lineHeight: "1.6", margin: "0 0 12px 0" }}>
              Sau khi thanh toán xong trên điện thoại, trang này sẽ tự cập nhật, bạn không cần bấm thêm gì.
            </p>

            <p style={{ fontSize: "13px", fontWeight: 700, margin: "0 0 16px 0", color: expired ? "#b91c1c" : "#854d0e" }}>
              {expired ? "Đã hết hạn" : "Đang chờ thanh toán..."}
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "12px", color: "#64748b" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Lock size={14} color="#0f766e" />
                <span>Giao dịch được mã hóa và bảo mật bởi Stripe</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Headphones size={14} color="#0f766e" />
                <span>Hỗ trợ thanh toán 24/7 qua Hotline: <strong style={{ color: "#0f172a" }}>1900 1234</strong></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Success Modal */}
      {paymentSuccess && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "grid",
            placeItems: "center",
            zIndex: 100,
            padding: "20px",
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "24px",
              maxWidth: "480px",
              width: "100%",
              padding: "36px 28px",
              textAlign: "center",
              boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
            }}
          >
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                backgroundColor: "#ecfdf5",
                color: "#10b981",
                display: "grid",
                placeItems: "center",
                margin: "0 auto 16px auto",
              }}
            >
              <CheckCircle2 size={38} strokeWidth={2.5} />
            </div>

            <h2 style={{ fontSize: "22px", fontWeight: "900", color: "#0f172a", margin: "0 0 8px 0" }}>
              Thanh Toán Thành Công!
            </h2>

            <p style={{ fontSize: "14px", color: "#64748b", margin: "0 0 20px 0", lineHeight: "1.6" }}>
              Giao dịch cho đơn đặt vé <strong style={{ color: "#0f766e" }}>{bookingCode}</strong> đã được xác nhận. Vé điện tử và thông tin hành trình đã được gửi qua email của bạn.
            </p>

            <div
              style={{
                backgroundColor: "#f8fafc",
                borderRadius: "14px",
                padding: "16px",
                border: "1px solid #f1f5f9",
                textAlign: "left",
                marginBottom: "24px",
                fontSize: "13px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#64748b" }}>Mã booking:</span>
                <strong style={{ color: "#0f172a" }}>{bookingCode}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#64748b" }}>Tour:</span>
                <strong style={{ color: "#0f172a" }}>{tourTitle}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#64748b" }}>Số tiền:</span>
                <strong style={{ color: "#0f766e" }}>{formatMoney(totalAmount)}</strong>
              </div>
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              <Link
                href={`/bookings/${targetBookingId}`}
                style={{
                  flex: 1,
                  padding: "12px",
                  borderRadius: "12px",
                  backgroundColor: "#0f766e",
                  color: "#ffffff",
                  fontSize: "14px",
                  fontWeight: "700",
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                }}
              >
                Xem chi tiết vé <ArrowRight size={15} />
              </Link>
              <Link
                href="/bookings"
                style={{
                  padding: "12px 18px",
                  borderRadius: "12px",
                  backgroundColor: "#f1f5f9",
                  color: "#334155",
                  fontSize: "14px",
                  fontWeight: "700",
                  textDecoration: "none",
                }}
              >
                Tour của tôi
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}