"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { bookingService } from "../services/bookingService";
import type { Booking } from "../types/booking";
import { getErrorMessage } from "@/lib/utils/error";
import { authSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";

export default function MyBookings() {
  const [items, setItems] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const canViewOwnBookings = authSession.hasPermission(PERMISSIONS.BOOKING_VIEW_OWN);

  useEffect(() => {
    if (!canViewOwnBookings) {
      setLoading(false);
      return;
    }

    bookingService
      .mine()
      .then(setItems)
      .catch((requestError: unknown) => setError(getErrorMessage(requestError, "Không thể tải booking")))
      .finally(() => setLoading(false));
  }, [canViewOwnBookings]);

  if (!canViewOwnBookings) {
    return <div className="error">Bạn không có quyền xem danh sách booking của mình.</div>;
  }

  if (loading) return <div className="skeleton">Đang tải booking...</div>;
  if (error) return <div className="error">{error}</div>;

  return items.length ? (
    <div style={{ display: "grid", gap: 14 }}>
      {items.map((booking) => (
        <Link key={booking.id} href={`/bookings/${booking.id}`} className="panel block transition hover:-translate-y-0.5 hover:shadow-md">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 20, alignItems: "center" }}>
            <div>
              <strong>Booking #{booking.id}</strong>
              <div className="muted" style={{ marginTop: 5 }}>
                Departure #{booking.departureId}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <span className="badge">{booking.status}</span>
              <div className="price" style={{ fontSize: 18, marginTop: 6 }}>
                {booking.totalPrice.toLocaleString("vi-VN")} ₫
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  ) : (
    <div className="empty">
      Bạn chưa có booking nào. <Link href="/tours" style={{ color: "#0f766e", fontWeight: 800 }}>Chọn tour</Link>.
    </div>
  );
}
