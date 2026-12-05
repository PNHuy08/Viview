"use client";

import { useMemo, useState } from "react";
import { Calendar, LayoutList, Check, AlertCircle } from "lucide-react";
import type { Departure } from "../types/tour";

interface TourDeparturesSectionProps {
  departures: Departure[];
  selectedDeparture?: Departure;
  onSelectDeparture: (departure: Departure) => void;
  price: number;
  durationDays: number;
}

function getDayOfWeek(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "T5";
  const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  return days[d.getDay()];
}

function formatDateDisplay(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "22/10";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}`;
}

function formatFullDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function formatEndFullDate(startStr: string, durationDays: number, explicitEndStr?: string): string {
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
  if (isNaN(start.getTime())) return "24/10/2026";
  const endDate = new Date(start.getTime() + Math.max(0, durationDays - 1) * 24 * 60 * 60 * 1000);
  const day = String(endDate.getDate()).padStart(2, "0");
  const month = String(endDate.getMonth() + 1).padStart(2, "0");
  const year = endDate.getFullYear();
  return `${day}/${month}/${year}`;
}

function getMonthYearLabel(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "Tháng 10 2026";
  return `Tháng ${d.getMonth() + 1} ${d.getFullYear()}`;
}

export default function TourDeparturesSection({
  departures,
  selectedDeparture,
  onSelectDeparture,
  price,
  durationDays,
}: TourDeparturesSectionProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>("ALL");

  // Filter out expired departures (startAt < today)
  const upcomingDepartures = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return departures.filter((dep) => {
      if (!dep.startAt) return false;
      const d = new Date(dep.startAt);
      if (isNaN(d.getTime())) return true;
      return d >= today;
    });
  }, [departures]);

  // Generate month list for tabs
  const monthTabs = useMemo(() => {
    const unique = new Set<string>();
    upcomingDepartures.forEach((dep) => {
      if (dep.startAt) {
        unique.add(getMonthYearLabel(dep.startAt));
      }
    });
    return Array.from(unique);
  }, [upcomingDepartures]);

  // Filter departures by selected month
  const filteredDepartures = useMemo(() => {
    if (selectedMonth === "ALL") return upcomingDepartures;
    return upcomingDepartures.filter((dep) => getMonthYearLabel(dep.startAt) === selectedMonth);
  }, [upcomingDepartures, selectedMonth]);

  return (
    <section className="tour-detail-card tour-departures-card" id="tour-departures-section">
      {/* Header */}
      <div className="tour-departures-header">
        <div>
          <div className="flex items-center gap-2">
            <Calendar size={20} className="text-teal-600" />
            <h2 className="tour-section-heading">Lịch khởi hành</h2>
          </div>
          <p className="tour-section-subheading">
            Chọn chuyến đi và số khách để xem tổng giá chính xác.
          </p>
        </div>
        <div className="departures-view-toggle">
          <button type="button" className="view-toggle-btn active" title="Dạng danh sách">
            <LayoutList size={16} />
          </button>
          <button type="button" className="view-toggle-btn" title="Dạng lịch">
            <Calendar size={16} />
          </button>
        </div>
      </div>

      {/* Month Filter Tabs */}
      <div className="departure-month-tabs">
        <button
          type="button"
          className={`month-tab-btn ${selectedMonth === "ALL" ? "active" : ""}`}
          onClick={() => setSelectedMonth("ALL")}
        >
          Tất cả
        </button>
        {monthTabs.map((month) => (
          <button
            type="button"
            key={month}
            className={`month-tab-btn ${selectedMonth === month ? "active" : ""}`}
            onClick={() => setSelectedMonth(month)}
          >
            {month}
          </button>
        ))}
      </div>

      {/* Departures List */}
      <div className="departure-items-grid">
        {filteredDepartures.map((departure) => {
          const isSelected = selectedDeparture?.id === departure.id;
          const isClosed = departure.status === "CLOSED";
          const isCancelled = departure.status === "CANCELLED";
          const isFull = departure.status === "FULL" || departure.capacity <= 0;
          const isUnavailable = isClosed || isCancelled || isFull;
          const remainingSpots = departure.capacity > 0 ? departure.capacity : 0;
          const startFormatted = formatFullDate(departure.startAt);
          const endFormatted = formatEndFullDate(departure.startAt, durationDays, departure.endAt);

          return (
            <div
              key={departure.id}
              className={`departure-row-item ${isSelected ? "selected" : ""} ${isUnavailable ? "sold-out opacity-75" : ""}`}
              onClick={() => {
                if (!isUnavailable) onSelectDeparture(departure);
              }}
            >
              {/* Left Date Box */}
              <div className="departure-date-badge">
                <span className="day-name">{getDayOfWeek(departure.startAt)}</span>
                <span className="day-number">{formatDateDisplay(departure.startAt)}</span>
              </div>

              {/* Middle Info */}
              <div className="departure-info-col">
                <div className="departure-date-range">
                  {startFormatted} – {endFormatted}
                </div>
                <div className="departure-status-row">
                  {isClosed ? (
                    <span className="spots-badge out bg-rose-50 text-rose-700 border border-rose-200">
                      <span className="dot red" /> Đã khóa nhận khách (Đóng đoàn)
                    </span>
                  ) : isCancelled ? (
                    <span className="spots-badge out bg-slate-100 text-slate-600 border border-slate-200">
                      <span className="dot red" /> Đã hủy
                    </span>
                  ) : isFull ? (
                    <span className="spots-badge out">
                      <span className="dot red" /> Hết chỗ
                    </span>
                  ) : (
                    <span className="spots-badge available">
                      <span className="dot green" /> Còn {remainingSpots} chỗ
                    </span>
                  )}
                </div>
              </div>

              {/* Right Price & Action */}
              <div className="departure-action-col shrink-0 whitespace-nowrap">
                <div className="departure-price-box shrink-0 whitespace-nowrap">
                  <span className="price-num whitespace-nowrap">{price.toLocaleString("vi-VN")} đ</span>
                  <span className="price-unit whitespace-nowrap">/ khách</span>
                </div>

                {isSelected ? (
                  <button
                    type="button"
                    className="dep-action-btn selected"
                    disabled
                  >
                    <Check size={16} /> Đã chọn
                  </button>
                ) : isClosed ? (
                  <button
                    type="button"
                    className="dep-action-btn disabled bg-rose-100 text-rose-700 cursor-not-allowed"
                    disabled
                  >
                    Đã Khóa
                  </button>
                ) : isUnavailable ? (
                  <button
                    type="button"
                    className="dep-action-btn disabled cursor-not-allowed"
                    disabled
                  >
                    Hết chỗ
                  </button>
                ) : (
                  <button
                    type="button"
                    className="dep-action-btn select"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectDeparture(departure);
                    }}
                  >
                    Yêu cầu
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {upcomingDepartures.length === 0 ? (
        <div className="empty-departures-box rounded-2xl bg-amber-50/70 border border-amber-200/90 p-8 text-center space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-1 shadow-2xs">
            <Calendar size={24} />
          </div>
          <h4 className="font-bold text-slate-800 text-sm">
            Lịch khởi hành sẽ sớm được cập nhật cho tour này!
          </h4>
          <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            Tour hiện chưa có chuyến đi mở bán. Ban tổ chức sẽ sớm công bố và mở bán các lịch khởi hành mới trong thời gian tới. Quý khách vui lòng theo dõi hoặc liên hệ hotline để nhận thông tin ưu tiên khi có lịch đi.
          </p>
        </div>
      ) : filteredDepartures.length === 0 ? (
        <div className="empty-departures-box rounded-2xl bg-slate-50 border border-slate-200 p-6 text-center text-xs text-slate-500">
          <AlertCircle size={22} className="text-amber-500 mx-auto mb-2" />
          <p>Không có chuyến khởi hành nào trong tháng đã chọn. Vui lòng chọn tháng khác hoặc bấm <b>Tất cả</b>.</p>
        </div>
      ) : null}
    </section>
  );
}
