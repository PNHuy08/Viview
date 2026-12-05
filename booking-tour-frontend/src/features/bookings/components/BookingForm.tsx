"use client";

import { type FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  Check,
  ShieldCheck,
  Calendar,
  Clock,
  Users,
  QrCode,
  Home,
  ChevronRight,
  Shield,
  Loader2,
} from "lucide-react";
import { bookingService } from "../services/bookingService";
import { paymentService } from "@/features/payments/services/paymentService";
import VoucherPriceSummary from "@/features/vouchers/components/customer/VoucherPriceSummary";
import VoucherSelector from "@/features/vouchers/components/customer/VoucherSelector";
import { useVoucherSelection } from "@/features/vouchers/hooks/useVoucherSelection";
import {
  calculateBookingSubtotal,
  isVoucherError,
  mapVoucherError,
} from "@/features/vouchers/utils/customerVoucherUtils";
import { publicApiClient } from "@/lib/api/client";
import type { BookingDraft } from "../types/booking";
import type { Tour, Departure } from "@/features/tours/types/tour";
import { authSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { getErrorMessage } from "@/lib/utils/error";

function isBookingDraft(value: unknown): value is BookingDraft {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  const departure = record.departure as Record<string, unknown> | undefined;
  return (
    Boolean(record.tour && typeof record.tour === "object") &&
    Boolean(departure && Number.isFinite(Number(departure.id))) &&
    Number.isFinite(Number(record.ticketQuantity)) &&
    Number.isFinite(Number(record.childQuantity)) &&
    Number.isFinite(Number(record.estimatedTotal))
  );
}

function formatDuration(days?: number) {
  if (!days || days <= 1) return "1 Ngày";
  return `${days} Ngày ${days - 1} Đêm`;
}

function formatDateVietnamese(dateStr?: string) {
  if (!dateStr) return "22/10/2026";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export default function BookingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryTourId = searchParams.get("tourId");
  const queryDepartureId = searchParams.get("departureId");

  const [draft, setDraft] = useState<BookingDraft | null>(null);
  const [fetchingTour, setFetchingTour] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Customer contact form state
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactAddress, setContactAddress] = useState("");
  const [notes, setNotes] = useState("");

  // Same bookkeeping as the tour panel: the backend prices every ticket at full price.
  const subtotal = draft
    ? calculateBookingSubtotal(draft.tour.price, draft.ticketQuantity, draft.childQuantity)
    : 0;
  const voucherSelection = useVoucherSelection({
    tourId: draft?.tour.id,
    tourDepartureId: draft?.departure.id,
    ticketQuantity: draft?.ticketQuantity ?? 0,
    childQuantity: draft?.childQuantity ?? 0,
    subtotal,
    initialCode: draft?.voucher?.voucherCode,
  });

  useEffect(() => {
    // 1. Try to load from sessionStorage
    const raw = sessionStorage.getItem("bookingDraft");
    let hasValidDraft = false;

    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (isBookingDraft(parsed)) {
          // If query params are provided, check if the session draft matches them
          const matchesQuery =
            (!queryTourId || String(parsed.tour.id) === queryTourId) &&
            (!queryDepartureId || String(parsed.departure.id) === queryDepartureId);

          if (matchesQuery) {
            setDraft(parsed);
            hasValidDraft = true;
            if (parsed.contactName) setContactName(parsed.contactName);
            if (parsed.contactPhone) setContactPhone(parsed.contactPhone);
            if (parsed.contactEmail) setContactEmail(parsed.contactEmail);
            if (parsed.contactAddress) setContactAddress(parsed.contactAddress);
            if (parsed.notes) setNotes(parsed.notes);
          }
        }
      } catch {
        // Ignore session parse error
      }
    }

    // 2. If not found in session but query params tourId & departureId are in URL, fetch from API
    if (!hasValidDraft && queryTourId) {
      setFetchingTour(true);
      const tourIdNum = Number(queryTourId);
      const depIdNum = queryDepartureId ? Number(queryDepartureId) : null;

      publicApiClient<Tour>(`/api/tours/${tourIdNum}`)
        .then((tour) => {
          const departure =
            tour.departures?.find((d: Departure) => d.id === depIdNum) ||
            tour.departures?.[0] || {
              id: depIdNum || 1,
              capacity: 25,
              startAt: new Date(Date.now() + 7 * 86400000).toISOString(),
              status: "OPEN",
            };

          const newDraft: BookingDraft = {
            tour,
            departure,
            ticketQuantity: 1,
            childQuantity: 0,
            estimatedTotal: tour.price || 2190000,
          };
          setDraft(newDraft);
        })
        .catch((err) => {
          setError(getErrorMessage(err, "Không thể tải thông tin tour."));
        })
        .finally(() => {
          setFetchingTour(false);
        });
    }

    // 3. Pre-fill logged-in user profile info
    const currentUser = authSession.user();
    if (currentUser) {
      setContactName((prev) => prev || currentUser.fullName || "");
      setContactEmail((prev) => prev || currentUser.email || "");
      setContactPhone((prev) => prev || currentUser.phone || "");
      setContactAddress((prev) => prev || currentUser.address || "");
    }
  }, [queryTourId, queryDepartureId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!draft || loading) return;

    // A voucher is still being confirmed by the backend: wait, so the amount we send is the confirmed one.
    if (voucherSelection.busy) return;

    if (!contactName.trim()) {
      setError("Vui lòng nhập họ và tên trưởng đoàn");
      return;
    }

    if (!contactPhone.trim()) {
      setError("Vui lòng nhập số điện thoại liên lạc");
      return;
    }

    if (!contactEmail.trim()) {
      setError("Vui lòng nhập địa chỉ email nhận vé điện tử");
      return;
    }

    // If user is not authenticated, save draft and redirect to login
    if (!authSession.isAuthenticated()) {
      const currentDraft: BookingDraft = {
        ...draft,
        contactName,
        contactPhone,
        contactEmail,
        contactAddress,
        notes,
        voucher:
          voucherSelection.applied ??
          (voucherSelection.selectedCode
            ? { voucherCode: voucherSelection.selectedCode }
            : undefined),
      };

      sessionStorage.setItem("bookingDraft", JSON.stringify(currentDraft));

      const redirectUrl = encodeURIComponent(
        `/bookings/new?tourId=${draft.tour.id}&departureId=${draft.departure.id}`
      );

      router.push(`/login?redirect=${redirectUrl}`);
      return;
    }

    if (!authSession.hasPermission(PERMISSIONS.BOOKING_CREATE)) {
      setError("Bạn không có quyền tạo booking.");
      return;
    }

    if (!authSession.hasPermission(PERMISSIONS.PAYMENT_CREATE_OWN)) {
      setError("Bạn không có quyền tạo thanh toán cho booking của mình.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 1. Tạo booking
      // The backend re-validates the voucher and the discount and returns the final amount in `totalPrice`.
      const appliedVoucher = voucherSelection.applied;
      const booking = await bookingService.create({
        tourDepartureId: draft.departure.id,
        ticketQuantity: draft.ticketQuantity,
        childQuantity: draft.childQuantity,
        ...(appliedVoucher
          ? {
              voucherCode: appliedVoucher.voucherCode,
              discountAmount: appliedVoucher.discountAmount,
            }
          : {}),
      });

      // 2. Tạo Stripe Checkout Session
      const payment = await paymentService.create(booking.id, "STRIPE");

      if (!payment.checkoutUrl) {
        throw new Error("Không nhận được link thanh toán từ Stripe");
      }

      // 3. Lưu context cho màn hình thanh toán
      const checkoutInfo = {
        bookingId: booking.id,
        paymentId: payment.id,
        checkoutUrl: payment.checkoutUrl,
        expiresAt: payment.expiresAt,
        booking,
        tour: draft.tour,
        departure: draft.departure,
        ticketQuantity: draft.ticketQuantity,
        childQuantity: draft.childQuantity,
        totalPrice: booking.totalPrice || appliedVoucher?.finalAmount || subtotal,
        discountAmount: booking.discountAmount ?? appliedVoucher?.discountAmount,
        voucherCode: booking.voucherCode ?? appliedVoucher?.voucherCode,
        contactName,
        contactPhone,
        contactEmail,
        contactAddress,
        notes,
      };

      sessionStorage.setItem(
        "lastBookingCheckout",
        JSON.stringify(checkoutInfo)
      );
      sessionStorage.removeItem("bookingDraft");

      // 4. Sang màn hình thanh toán
      router.push(
        `/payments?bookingId=${booking.id}&paymentId=${payment.id}`
      );
    } catch (requestError: unknown) {
      if (isVoucherError(requestError)) {
        // The voucher changed since it was applied (used up, expired, different discount...).
        // No payment was started: drop it, reload the list and let the customer confirm the new total.
        voucherSelection.clear();
        voucherSelection.reload();
        setError(mapVoucherError(requestError));
      } else {
        setError(
          getErrorMessage(
            requestError,
            "Không thể tạo thanh toán. Vui lòng thử lại."
          )
        );
      }
      setLoading(false);
    }
  }
  if (!draft) {
    return (
      <div style={{ maxWidth: "800px", margin: "40px auto", textAlign: "center", padding: "48px 24px" }} className="panel">
        <h2 style={{ fontSize: "24px", color: "#0f172a", marginBottom: "12px" }}>Chưa có tour nào được chọn</h2>
        <p style={{ color: "#64748b", marginBottom: "24px" }}>Vui lòng chọn lịch khởi hành và số lượng khách từ trang chi tiết tour.</p>
        <Link href="/tours" className="btn btn-primary" style={{ padding: "12px 28px", borderRadius: "12px" }}>
          Khám phá danh sách Tour
        </Link>
      </div>
    );
  }

  const adultTickets = Math.max(0, draft.ticketQuantity - (draft.childQuantity || 0));
  const childTickets = draft.childQuantity || 0;
  const guestLabel = childTickets > 0
    ? `${adultTickets} Người lớn, ${childTickets} Trẻ em`
    : `${adultTickets} Người lớn`;

  return (
    <div style={{ maxWidth: "1140px", margin: "0 auto", padding: "8px 0 60px" }}>
      {/* Breadcrumb */}
      <nav style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#64748b", marginBottom: "20px" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "4px", color: "#64748b", textDecoration: "none" }}>
          <Home size={14} /> Trang chủ
        </Link>
        <ChevronRight size={13} color="#94a3b8" />
        <Link href="/tours" style={{ color: "#64748b", textDecoration: "none" }}>
          Tour du lịch
        </Link>
        <ChevronRight size={13} color="#94a3b8" />
        <span style={{ color: "#0f172a", fontWeight: "600" }}>Thông tin đặt chỗ & Thanh toán</span>
      </nav>

      {/* Main Page Title */}
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "32px", fontWeight: "900", color: "#0f172a", margin: "0 0 8px 0", letterSpacing: "-0.5px" }}>
          Xác Nhận & Đặt Tour
        </h1>
        <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>
          Vui lòng điền chính xác thông tin để chúng tôi chuẩn bị vé và bảo hiểm tốt nhất cho bạn
        </p>
      </div>

      {error && (
        <div style={{ backgroundColor: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "14px 18px", borderRadius: "12px", marginBottom: "24px", fontSize: "14px", fontWeight: "500" }}>
          {error}
        </div>
      )}

      <form onSubmit={submit}>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-8 items-start">
          {/* LEFT COLUMN: Input Forms */}
          <div className="flex flex-col gap-5">
            
            {/* Step 1: Thông Tin Liên Hệ Người Đặt */}
            <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0", padding: "24px", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
                <div style={{ width: "24px", height: "24px", borderRadius: "50%", backgroundColor: "#0f766e", color: "#ffffff", display: "grid", placeItems: "center", fontSize: "13px", fontWeight: "800" }}>
                  1
                </div>
                <h2 style={{ fontSize: "16px", fontWeight: "800", color: "#0f172a", margin: 0 }}>
                  Thông Tin Liên Hệ Người Đặt
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                    Họ và tên trưởng đoàn <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Nguyễn Văn Hào"
                    required
                    style={{
                      width: "100%",
                      padding: "11px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "14px",
                      color: "#0f172a",
                      backgroundColor: "#ffffff",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                    Số điện thoại liên lạc <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="0912 345 678"
                    required
                    style={{
                      width: "100%",
                      padding: "11px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "14px",
                      color: "#0f172a",
                      backgroundColor: "#ffffff",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                    Địa chỉ Email (nhận vé điện tử) <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="hao.nguyen@example.com"
                    required
                    style={{
                      width: "100%",
                      padding: "11px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "14px",
                      color: "#0f172a",
                      backgroundColor: "#ffffff",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                    Địa chỉ thường trú
                  </label>
                  <input
                    type="text"
                    value={contactAddress}
                    onChange={(e) => setContactAddress(e.target.value)}
                    placeholder="Quận 1, TP. Hồ Chí Minh"
                    style={{
                      width: "100%",
                      padding: "11px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "14px",
                      color: "#0f172a",
                      backgroundColor: "#ffffff",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>

              <div style={{ marginTop: "16px" }}>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                  Ghi chú đặc biệt (ăn kiêng, dị ứng, phòng đôi...)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ví dụ: Ăn chay, yêu cầu phòng tầng cao hướng biển..."
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                    fontSize: "14px",
                    color: "#0f172a",
                    backgroundColor: "#ffffff",
                    outline: "none",
                    boxSizing: "border-box",
                    resize: "vertical",
                  }}
                />
              </div>
            </div>

            {/* Step 2: Phương Thức Thanh Toán */}
            <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0", padding: "24px", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
                <div style={{ width: "24px", height: "24px", borderRadius: "50%", backgroundColor: "#0f766e", color: "#ffffff", display: "grid", placeItems: "center", fontSize: "13px", fontWeight: "800" }}>
                  2
                </div>
                <h2 style={{ fontSize: "16px", fontWeight: "800", color: "#0f172a", margin: 0 }}>
                  Phương Thức Thanh Toán
                </h2>
              </div>

              {/* Selected Payment Option Card */}
              <div
                style={{
                  border: "2px solid #0f766e",
                  backgroundColor: "#f0fdfa",
                  borderRadius: "14px",
                  padding: "16px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "14px",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: "14px" }}>
                  <div style={{ marginTop: "3px" }}>
                    <div
                      style={{
                        width: "18px",
                        height: "18px",
                        borderRadius: "50%",
                        border: "2px solid #0f766e",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <div style={{ width: "9px", height: "9px", borderRadius: "50%", backgroundColor: "#0f766e" }} />
                    </div>
                  </div>

                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "14px", fontWeight: "700", color: "#0f172a" }}>
                      <QrCode size={16} color="#0f766e" />
                      <span>Thanh toán Online (VietQR / Chuyển khoản tức thì / MoMo / VNPay)</span>
                    </div>
                    <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#64748b" }}>
                      Tự động tạo mã QR chính xác số tiền, quét mã xác nhận vé tự động trong 30 giây.
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: "#ecfdf5",
                    color: "#047857",
                    border: "1px solid #a7f3d0",
                    fontSize: "11px",
                    fontWeight: "800",
                    padding: "4px 10px",
                    borderRadius: "20px",
                    whiteSpace: "nowrap",
                    letterSpacing: "0.5px",
                  }}
                >
                  KHUYÊN DÙNG
                </div>
              </div>
            </div>

            {/* Policy & Service Commitments Box */}
            <div
              style={{
                backgroundColor: "#f8fafc",
                borderRadius: "16px",
                border: "1px dashed #cbd5e1",
                padding: "20px 24px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#0f766e", fontWeight: "700", fontSize: "14px", marginBottom: "14px" }}>
                <ShieldCheck size={18} />
                <span>Chính Sách Hủy Vé & Cam Kết Dịch Vụ</span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "13px", color: "#475569" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
                  <div style={{ width: "16px", height: "16px", borderRadius: "50%", backgroundColor: "#10b981", color: "#ffffff", display: "grid", placeItems: "center", flexShrink: 0, marginTop: "2px" }}>
                    <Check size={11} strokeWidth={3} />
                  </div>
                  <span>
                    <strong style={{ color: "#1e293b" }}>Miễn phí hủy tour:</strong> Được hoàn tiền 100% nếu hủy trước 7 ngày khởi hành.
                  </span>
                </div>

                <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
                  <div style={{ width: "16px", height: "16px", borderRadius: "50%", backgroundColor: "#10b981", color: "#ffffff", display: "grid", placeItems: "center", flexShrink: 0, marginTop: "2px" }}>
                    <Check size={11} strokeWidth={3} />
                  </div>
                  <span>
                    <strong style={{ color: "#1e293b" }}>Bao gồm trọn gói:</strong> Vé tham quan, phòng nghỉ tiêu chuẩn, các bữa ăn chính và xe đưa đón theo chương trình.
                  </span>
                </div>

                <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
                  <div style={{ width: "16px", height: "16px", borderRadius: "50%", backgroundColor: "#10b981", color: "#ffffff", display: "grid", placeItems: "center", flexShrink: 0, marginTop: "2px" }}>
                    <Check size={11} strokeWidth={3} />
                  </div>
                  <span>
                    <strong style={{ color: "#1e293b" }}>Giữ chỗ đảm bảo:</strong> Vé được xác nhận tức thì sau khi hoàn tất thanh toán trực tuyến.
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Compact Order Summary Card */}
          <aside className="w-full lg:sticky lg:top-24 h-fit">
            <div
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                border: "1px solid #e2e8f0",
                padding: "24px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              }}
            >
              <div style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                CHI TIẾT ĐƠN ĐẶT
              </div>

              <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#0f172a", margin: "8px 0 20px 0", lineHeight: "1.4" }}>
                {draft.tour.title}
              </h3>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "13px", color: "#475569" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Calendar size={15} color="#0f766e" /> Khởi hành:
                  </span>
                  <strong style={{ color: "#0f172a" }}>
                    {formatDateVietnamese(draft.departure.startAt)}
                  </strong>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Clock size={15} color="#0f766e" /> Thời lượng:
                  </span>
                  <strong style={{ color: "#0f172a" }}>
                    {formatDuration(draft.tour.durationDays)}
                  </strong>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Users size={15} color="#0f766e" /> Hành khách:
                  </span>
                  <strong style={{ color: "#0f172a" }}>
                    {guestLabel}
                  </strong>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span>Bảo hiểm du lịch:</span>
                  <strong style={{ color: "#10b981", fontWeight: "700" }}>
                    Miễn phí
                  </strong>
                </div>
              </div>

              {/* Dotted separator */}
              <div style={{ borderTop: "1px dashed #e2e8f0", margin: "18px 0" }} />

              {/* Voucher: can still be changed before paying */}
              <div style={{ marginBottom: "18px" }}>
                <VoucherSelector selection={voucherSelection} />
              </div>

              {/* Total Price (with the confirmed voucher discount, if any) */}
              <VoucherPriceSummary
                variant="checkout"
                subtotal={subtotal}
                applied={voucherSelection.applied}
              />

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || voucherSelection.busy}
                style={{
                  width: "100%",
                  padding: "14px 20px",
                  borderRadius: "12px",
                  backgroundColor: "#0f766e",
                  color: "#ffffff",
                  fontSize: "15px",
                  fontWeight: "700",
                  border: "none",
                  cursor: loading ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  boxShadow: "0 2px 8px rgba(15, 118, 110, 0.25)",
                  transition: "background-color 0.2s",
                }}
              >
                <Lock size={16} />
                {loading ? "Đang xử lý đặt chỗ..." : "Xác Nhận & Thanh Toán"}
              </button>

              {/* BookingTour Trust Guarantee Box */}
              <div
                style={{
                  backgroundColor: "#f8fafc",
                  borderRadius: "12px",
                  padding: "12px 14px",
                  marginTop: "16px",
                  border: "1px solid #f1f5f9",
                  fontSize: "12px",
                  color: "#64748b",
                  lineHeight: "1.5",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#0f766e", fontWeight: "700", marginBottom: "4px" }}>
                  <Shield size={14} />
                  <span>Cam kết từ BookingTour:</span>
                </div>
                <span>Thông tin đặt vé của bạn được mã hóa và bảo mật an toàn 100%.</span>
              </div>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
}
