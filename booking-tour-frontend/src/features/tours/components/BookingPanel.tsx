"use client";

import { useMemo, useSyncExternalStore, useState } from "react";
import { useRouter } from "next/navigation";
import { Send, Lock, PhoneCall, Check, Minus, Plus } from "lucide-react";
import type { TourCard, Departure, Tour } from "../types/tour";
import type { BookingDraft } from "@/features/bookings/types/booking";
import VoucherPriceSummary from "@/features/vouchers/components/customer/VoucherPriceSummary";
import VoucherSelector from "@/features/vouchers/components/customer/VoucherSelector";
import { useVoucherSelection } from "@/features/vouchers/hooks/useVoucherSelection";
import {
  CHILD_PRICE_RATIO,
  calculateBookingSubtotal,
} from "@/features/vouchers/utils/customerVoucherUtils";
import { authSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";

const emptySubscribe = () => () => { };

interface BookingPanelProps {
  tour: Tour | TourCard;
  departures: Departure[];
  selectedDeparture?: Departure;
  onSelectDeparture?: (departure: Departure) => void;
}

function canBook(departure: Departure) {
  const status = String(departure.status ?? "OPEN").toUpperCase();
  const isExpired = departure.startAt
    ? new Date(departure.startAt).getTime() <
    new Date().setHours(0, 0, 0, 0)
    : false;

  return !isExpired && status === "OPEN" && departure.capacity > 0;
}

function formatFullDate(dateStr: string): string {
  const date = new Date(dateStr);

  if (isNaN(date.getTime())) {
    return dateStr;
  }

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}

function formatEndDate(
  startStr: string,
  durationDays: number,
  explicitEndStr?: string,
): string {
  if (explicitEndStr) {
    const end = new Date(explicitEndStr);

    if (!isNaN(end.getTime())) {
      const day = String(end.getDate()).padStart(2, "0");
      const month = String(end.getMonth() + 1).padStart(2, "0");
      const year = end.getFullYear();

      return `${day}/${month}/${year}`;
    }
  }

  const start = new Date(startStr);

  if (isNaN(start.getTime())) {
    return "24/10/2026";
  }

  const endDate = new Date(
    start.getTime() +
    Math.max(0, durationDays - 1) * 24 * 60 * 60 * 1000,
  );

  const day = String(endDate.getDate()).padStart(2, "0");
  const month = String(endDate.getMonth() + 1).padStart(2, "0");
  const year = endDate.getFullYear();

  return `${day}/${month}/${year}`;
}

function formatDuration(days?: number): string {
  if (!days || days <= 1) {
    return "1 Ngày";
  }

  return `${days} Ngày ${days - 1} Đêm`;
}

export default function BookingPanel({
  tour,
  departures,
  selectedDeparture,
}: BookingPanelProps) {
  const router = useRouter();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const available = departures.filter(canBook);

  // Fallback to first available departure if selectedDeparture not provided
  const activeDeparture =
    selectedDeparture || available[0] || departures[0];

  const [adultTickets, setAdultTickets] = useState(1);
  const [childTickets, setChildTickets] = useState(0);
  const [infantTickets, setInfantTickets] = useState(0);

  const totalSeats = adultTickets + childTickets;
  const adultPrice = tour.price;
  // Same child price as the backend charges (see CHILD_PRICE_RATIO), so "Tạm tính", the voucher minimum
  // and the Stripe amount agree.
  const childPrice = Math.round(tour.price * CHILD_PRICE_RATIO);

  const canStartBooking =
    !isClient ||
    !authSession.isAuthenticated() ||
    (authSession.hasPermission(PERMISSIONS.BOOKING_CREATE) &&
      authSession.hasPermission(PERMISSIONS.PAYMENT_CREATE_OWN));

  const estimatedTotal = useMemo(() => {
    return calculateBookingSubtotal(tour.price, totalSeats, childTickets);
  }, [tour.price, totalSeats, childTickets]);

  const voucherSelection = useVoucherSelection({
    tourId: tour.id,
    tourDepartureId: activeDeparture?.id,
    ticketQuantity: totalSeats,
    childQuantity: childTickets,
    subtotal: estimatedTotal,
  });

  const maxAvailable = activeDeparture?.capacity || 30;

  function scrollToDepartures() {
    const element = document.getElementById("tour-departures-section");

    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  }

  function handleBooking() {
    if (!activeDeparture || !canStartBooking) {
      return;
    }

    const draft: BookingDraft = {
      tour,
      departure: activeDeparture,
      ticketQuantity: adultTickets + childTickets,
      childQuantity: childTickets,
      estimatedTotal,
      voucher:
        voucherSelection.applied ??
        (voucherSelection.selectedCode
          ? { voucherCode: voucherSelection.selectedCode }
          : undefined),
    };

    sessionStorage.setItem("bookingDraft", JSON.stringify(draft));

    router.push(
      `/bookings/new?tourId=${tour.id}&departureId=${activeDeparture.id}`,
    );
  }

  const startDateText = activeDeparture
    ? formatFullDate(activeDeparture.startAt)
    : "Sắp mở bán";

  const endDateText = activeDeparture
    ? formatEndDate(
      activeDeparture.startAt,
      tour.durationDays,
      activeDeparture.endAt,
    )
    : "Chờ cập nhật";

  const durationText = formatDuration(tour.durationDays);

  return (
    <aside className="sticky-booking-sidebar" aria-label="Khung đặt tour">
      <div className="booking-sidebar-card">
        {/* Header */}
        <div className="booking-card-head">
          <h2 className="booking-card-title">Chọn khách</h2>
        </div>

        {/* Selected Departure Range Sub-box */}
        <div className="selected-date-box">
          <div className="selected-date-text">
            {activeDeparture ? (
              <>
                <span>
                  {startDateText} – {endDateText}
                </span>
                <span className="dot-sep">•</span>
                <span>{durationText}</span>
              </>
            ) : (
              <span className="text-amber-700 font-bold">
                Lịch khởi hành sẽ sớm được cập nhật
              </span>
            )}
          </div>

          {activeDeparture && (
            <button
              type="button"
              className="btn-change-date"
              onClick={scrollToDepartures}
            >
              Đổi ngày
            </button>
          )}
        </div>

        {/* Ticket Selector Rows */}
        <div className="ticket-types-list">
          {/* Row 1: Người lớn */}
          <div className="ticket-type-row">
            <div>
              <div className="ticket-name">
                Người lớn <span className="ticket-age">&gt; 12 tuổi</span>
              </div>

              <div className="ticket-price-unit">
                {adultPrice.toLocaleString("vi-VN")} đ
              </div>
            </div>

            <div className="ticket-qty-control">
              <button
                type="button"
                className="qty-btn"
                aria-label="Giảm vé người lớn"
                onClick={() =>
                  setAdultTickets((value) => Math.max(1, value - 1))
                }
                disabled={adultTickets <= 1}
              >
                <Minus size={14} />
              </button>

              <span className="qty-number">{adultTickets}</span>

              <button
                type="button"
                className="qty-btn"
                aria-label="Tăng vé người lớn"
                onClick={() => setAdultTickets((value) => value + 1)}
                disabled={totalSeats + 1 > maxAvailable}
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          {/* Row 2: Trẻ em */}
          <div className="ticket-type-row">
            <div>
              <div className="ticket-name">
                Trẻ em <span className="ticket-age">5 - 11 tuổi</span>
              </div>

              <div className="ticket-price-unit">
                {childPrice.toLocaleString("vi-VN")} đ
              </div>
            </div>

            <div className="ticket-qty-control">
              <button
                type="button"
                className="qty-btn"
                aria-label="Giảm vé trẻ em"
                onClick={() =>
                  setChildTickets((value) => Math.max(0, value - 1))
                }
                disabled={childTickets <= 0}
              >
                <Minus size={14} />
              </button>

              <span className="qty-number">{childTickets}</span>

              <button
                type="button"
                className="qty-btn"
                aria-label="Tăng vé trẻ em"
                onClick={() => setChildTickets((value) => value + 1)}
                disabled={totalSeats + 1 > maxAvailable}
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          {/* Row 3: Em bé */}
          <div className="ticket-type-row">
            <div>
              <div className="ticket-name">
                Em bé <span className="ticket-age">&lt; 2 tuổi</span>
              </div>

              <div className="ticket-price-unit free">Miễn phí</div>
            </div>

            <div className="ticket-qty-control">
              <button
                type="button"
                className="qty-btn"
                aria-label="Giảm vé em bé"
                onClick={() =>
                  setInfantTickets((value) => Math.max(0, value - 1))
                }
                disabled={infantTickets <= 0}
              >
                <Minus size={14} />
              </button>

              <span className="qty-number">{infantTickets}</span>

              <button
                type="button"
                className="qty-btn"
                aria-label="Tăng vé em bé"
                onClick={() => setInfantTickets((value) => value + 1)}
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Total Price Box */}
        <div className="booking-summary-box">
          <div className="flex justify-between items-baseline mb-1">
            <span className="summary-label">Tạm tính</span>

            <span className="summary-total-price">
              {estimatedTotal.toLocaleString("vi-VN")} đ
            </span>
          </div>

          <div className="flex justify-between items-center text-xs text-slate-500">
            <span>
              {adultTickets} người lớn
              {childTickets > 0 ? `, ${childTickets} trẻ em` : ""}
              {infantTickets > 0 ? `, ${infantTickets} em bé` : ""}
            </span>

            <span className="text-emerald-700 font-medium flex items-center gap-1">
              <Check size={12} /> Đã bao gồm thuế & phí
            </span>
          </div>

          <VoucherPriceSummary
            variant="panel"
            subtotal={estimatedTotal}
            applied={voucherSelection.applied}
          />
        </div>

        {/* Voucher: pick one of the tour's vouchers (between the subtotal and the action button) */}
        <VoucherSelector selection={voucherSelection} />

        {/* Action Button */}
        <button
          type="button"
          className="btn-submit-booking"
          onClick={handleBooking}
          disabled={
            !activeDeparture ||
            !canStartBooking ||
            !canBook(activeDeparture) ||
            adultTickets === 0
          }
        >
          <Send size={18} />

          <span>
            {!activeDeparture
              ? "Sẽ sớm mở bán lịch đi"
              : activeDeparture.status === "CLOSED"
                ? "Đã đóng nhận khách"
                : activeDeparture.status === "FULL" ||
                  activeDeparture.capacity <= 0
                  ? "Chuyến đi đã hết chỗ"
                  : "Gửi yêu cầu"}
          </span>
        </button>

        {/* Trust & Guarantee Note */}
        <div className="booking-trust-note">
          <Lock size={14} className="shrink-0 text-slate-400" />
          <span>
            Thông tin chuyến đi sẽ được giữ chỗ ở bước tiếp theo.
          </span>
        </div>
      </div>

      {/* 24/7 Support Hotline Box */}
      <div className="sidebar-hotline-box">
        <PhoneCall size={20} className="text-teal-600" />

        <div>
          <div className="text-xs text-slate-500 font-semibold">
            Tư vấn hỗ trợ 24/7
          </div>

          <a
            href="tel:19006868"
            className="text-base font-extrabold text-teal-700 hover:underline"
          >
            1900 6868 (Miễn phí cước)
          </a>
        </div>
      </div>
    </aside>
  );
}