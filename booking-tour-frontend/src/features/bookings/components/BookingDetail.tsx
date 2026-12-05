"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CreditCard, RotateCcw, Ticket, UsersRound } from "lucide-react";
import { getErrorMessage } from "@/lib/utils/error";
import { bookingService } from "../services/bookingService";
import type { Booking } from "../types/booking";
import { authSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";

function formatMoney(value?: number) {
  return value == null ? "Chờ backend xác nhận" : `${value.toLocaleString("vi-VN")} ₫`;
}

function formatDate(value?: string) {
  if (!value) return "Chưa cập nhật";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("vi-VN");
}

export default function BookingDetail({ bookingId }: { bookingId: number }) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  const canViewOwnBookings = authSession.hasPermission(PERMISSIONS.BOOKING_VIEW_OWN);
  const canCancelOwnBookings = authSession.hasPermission(PERMISSIONS.BOOKING_CANCEL_OWN);

  const isCancelable = useMemo(
    () => canCancelOwnBookings && (booking?.status === "PENDING_PAYMENT" || booking?.status === "CONFIRMED"),
    [booking?.status, canCancelOwnBookings],
  );

  useEffect(() => {
    if (!canViewOwnBookings) {
      setLoading(false);
      return;
    }

    bookingService.detail(bookingId)
      .then(setBooking)
      .catch((requestError: unknown) => setError(getErrorMessage(requestError, "Không thể tải chi tiết booking")))
      .finally(() => setLoading(false));
  }, [bookingId, canViewOwnBookings]);

  async function cancelBooking() {
    if (!booking || !window.confirm("Bạn có chắc muốn hủy booking này?")) return;
    setWorking(true);
    setError("");
    try {
      setBooking(await bookingService.cancel(booking.id));
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Không thể hủy booking"));
    } finally {
      setWorking(false);
    }
  }

  if (!canViewOwnBookings) {
    return <div className="error">Bạn không có quyền xem chi tiết booking của mình.</div>;
  }

  if (loading) return <div className="skeleton">Đang tải chi tiết booking...</div>;
  if (!booking) return <div className="error">{error || "Không tìm thấy booking."}</div>;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_350px]">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <span className="text-sm font-bold uppercase tracking-wide text-teal-700">Booking #{booking.id}</span>
            <h1 className="mt-2 text-3xl font-black text-slate-900">Chi tiết booking</h1>
            <p className="mt-2 text-sm text-slate-500">Theo dõi trạng thái booking và tiến hành thanh toán.</p>
          </div>
          <span className="rounded-full bg-teal-50 px-4 py-2 text-sm font-black text-teal-700">{booking.status ?? "PENDING"}</span>
        </div>

        {error && <div className="error mt-5">{error}</div>}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Info icon={<CalendarDays size={18}/>} label="Ngày đặt" value={formatDate(booking.bookedAt)} />
          <Info icon={<UsersRound size={18}/>} label="Vé người lớn" value={String(booking.ticketQuantity ?? "Chưa cập nhật")} />
          <Info icon={<Ticket size={18}/>} label="Vé trẻ em" value={String(booking.childQuantity ?? 0)} />
          <Info icon={<Ticket size={18}/>} label="Departure ID" value={String(booking.departureId ?? "-")} />
        </div>

        <div className="mt-6 rounded-2xl bg-slate-50 p-5">
          <div className="flex items-center justify-between gap-4">
            <span className="font-semibold text-slate-600">Tổng tiền</span>
            <strong className="text-xl text-rose-600">{formatMoney(booking.totalPrice)}</strong>
          </div>
          <p className="mb-0 mt-2 text-xs leading-5 text-slate-500">Giá và điều kiện hợp lệ cuối cùng do backend quyết định.</p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link className="btn btn-outline" href="/tours">Xem tour khác</Link>
          {isCancelable && (
            <button type="button" className="btn btn-danger" disabled={working} onClick={cancelBooking}>
              <RotateCcw size={16} />
              {working ? "Đang xử lý..." : "Hủy booking"}
            </button>
          )}
        </div>
      </section>

      <aside className="grid gap-4 self-start lg:sticky lg:top-24">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <CreditCard className="text-teal-700" />
          <h2 className="mt-4 text-xl font-black text-slate-900">Thanh toán</h2>
          <p className="text-sm leading-6 text-slate-500">Khởi tạo hoặc kiểm tra giao dịch thanh toán của booking này.</p>
          <Link className="btn btn-primary mt-3 w-full" href={`/payments?bookingId=${booking.id}`}>Đến thanh toán</Link>
        </div>
      </aside>
    </div>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-slate-100 p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700">{icon}</span>
      <div><div className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</div><div className="mt-1 font-bold text-slate-800">{value}</div></div>
    </div>
  );
}
