"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  PlayCircle,
  Zap,
  SlidersHorizontal,
  ExternalLink,
  User,
  Edit3,
  Trash2,
} from "lucide-react";
import DateInputVN from "@/components/shared/DateInputVN";
import { formatDateVN, isDepartureUpcoming } from "@/lib/utils/date";
import type { TourCard, Departure, TourGuide } from "@/features/tours/types/tour";
import { TOUR_NOT_ACTIVE_MESSAGE, canCreateDepartureFor, departureLengthError } from "@/features/tours/utils/departureRules";
import { NO_PLACE_LABEL } from "@/features/tours/utils/tourPlace";

export interface DepartureWithMeta extends Departure {
  tourId?: number;
  guideName?: string;
  bookedSeats?: number;
  availableSeats?: number;
  price?: number;
}

interface TourDeparturesAccordionProps {
  tour: TourCard;
  deps: DepartureWithMeta[];
  openDepsCount: number;
  hasNoDepartures: boolean;
  formatVND: (num?: number) => string;
  renderStatusBadge: (status?: string, tour?: TourCard) => React.ReactNode;
  onQuickChangeStatus: (tour: TourCard, targetStatus: "ACTIVE" | "DRAFT" | "INACTIVE") => void;
  quickStartDate: string;
  quickEndDate: string;
  quickPrice: string;
  quickCapacity: number;
  quickGuide: string;
  addingDeparture: boolean;
  guideList: TourGuide[];
  onQuickStartDateChange: (val: string) => void;
  onQuickEndDateChange: (val: string) => void;
  onQuickPriceChange: (val: string) => void;
  onQuickCapacityChange: (val: number) => void;
  onQuickGuideChange: (val: string) => void;
  onApplyDateSuggestion: (weeksAhead: number, durationDays: number) => void;
  onAddQuickDeparture: (tourId: number) => void;
  onDeleteDeparture: (tourId: number, depId?: number) => void;
  activeFilter: "UPCOMING" | "ALL" | "PAST";
  onSetDepFilter: (filter: "UPCOMING" | "ALL" | "PAST") => void;
}

export default function TourDeparturesAccordion({
  tour,
  deps,
  openDepsCount,
  hasNoDepartures,
  formatVND,
  renderStatusBadge,
  onQuickChangeStatus,
  quickStartDate,
  quickEndDate,
  quickPrice,
  quickCapacity,
  quickGuide,
  addingDeparture,
  guideList,
  onQuickStartDateChange,
  onQuickEndDateChange,
  onQuickPriceChange,
  onQuickCapacityChange,
  onQuickGuideChange,
  onApplyDateSuggestion,
  onAddQuickDeparture,
  onDeleteDeparture,
  activeFilter,
  onSetDepFilter,
}: TourDeparturesAccordionProps) {
  const quickLengthError = departureLengthError(quickStartDate, quickEndDate, tour.durationDays);
  const upcomingDeps = deps.filter((d) => isDepartureUpcoming(d.startAt));
  const pastDeps = deps.filter((d) => !isDepartureUpcoming(d.startAt));
  const displayedDeps =
    activeFilter === "UPCOMING" ? upcomingDeps : activeFilter === "PAST" ? pastDeps : deps;

  return (
    <div className="border-t border-slate-100 bg-slate-50/40 p-5 space-y-5 animate-in fade-in duration-200">
      {/* 1. TOP HEADER BOX TRONG ACCORDION */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-slate-100 bg-slate-100">
            <Image
              src={tour.imageUrl || "https://images.unsplash.com/photo-1528127269322-539801943592?w=500&auto=format&fit=crop&q=80"}
              alt={tour.title}
              fill
              unoptimized
              className="object-cover"
              sizes="56px"
            />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-teal-50 text-teal-700 border border-teal-200">
                QUẢN LÝ LỊCH KHỞI HÀNH
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600">
                # QUANH NĂM
              </span>
              {renderStatusBadge(tour.status, tour)}
            </div>
            <h3 className="font-extrabold text-slate-800 text-sm">
              {tour.title}
            </h3>
            <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-2 mt-1">
              <span>📍 {tour.destination || NO_PLACE_LABEL}</span>
              <span>•</span>
              <span>⏱ {tour.durationDays || 1} Ngày {(tour.durationDays || 1) > 1 ? (tour.durationDays || 1) - 1 + " Đêm" : ""}</span>
              <span>•</span>
              <span>Khung vận hành: Quanh năm</span>
              <span>•</span>
              <span>Giá chuẩn: <b className="text-teal-700">{formatVND(tour.price || 0)}</b></span>
            </div>
          </div>
        </div>

        {/* 2 Thẻ Thống Kê Mini Bên Phải */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2 text-center min-w-[90px]">
            <div className="text-lg font-extrabold text-slate-800">{deps.length}</div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Tổng Chuyến</div>
          </div>
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2 text-center min-w-[90px]">
            <div className="text-lg font-extrabold text-emerald-600">{openDepsCount}</div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Đang Mở Bán</div>
          </div>
        </div>
      </div>

      {/* THÔNG BÁO NẾU TOUR Ở TRẠNG THÁI BẢN NHÁP DRAFT */}
      {tour.status === "DRAFT" && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 text-amber-700">
              <AlertTriangle size={18} />
            </div>
            <div>
              <h4 className="font-bold text-xs text-amber-900">
                Tour đang ở trạng thái Bản Nháp (DRAFT)
              </h4>
              <p className="text-[11px] text-amber-700 mt-0.5">
                Tour này hiện đang tạm ẩn khỏi trang chủ. Bạn có thể bấm nút bên phải để kích hoạt Mở Bán ngay.
              </p>
            </div>
          </div>
          <button
            onClick={() => onQuickChangeStatus(tour, "ACTIVE")}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <PlayCircle size={15} />
            <span>Kích Hoạt Mở Bán (ACTIVE)</span>
          </button>
        </div>
      )}

      {/* THÔNG BÁO CẢNH BÁO NẾU TOUR CHƯA CÓ CHUYẾN ĐI NÀO */}
      {hasNoDepartures && (
        <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4 flex items-start gap-3 shadow-xs animate-in fade-in">
          <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 text-amber-700">
            <AlertTriangle size={18} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-xs text-amber-900">
                Thông báo: Hiện tour này chưa có chuyến đi (lịch khởi hành) nào!
              </h4>
              <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-amber-200 text-amber-800">
                CẦN MỞ BÁN
              </span>
            </div>
            <p className="text-[11px] text-amber-700 mt-1">
              Khách hàng sẽ chưa thể đặt vé cho tour này. Hãy sử dụng biểu mẫu <b>Thêm Nhanh Chuyến Khởi Hành</b> bên dưới để tạo ngày khởi hành đầu tiên.
            </p>
          </div>
        </div>
      )}

      {/* 2. FORM THÊM NHANH CHUYẾN KHỞI HÀNH (Inline Quick Add) */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs">
        {!canCreateDepartureFor(tour) && (
          <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-800">
            {TOUR_NOT_ACTIVE_MESSAGE}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <Zap size={14} className="text-amber-500 fill-amber-500" />
            <span>Thêm Nhanh Chuyến Khởi Hành (Không cần mở modal)</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Gợi ý ngày:</span>
            <button
              type="button"
              onClick={() => onApplyDateSuggestion(0, tour.durationDays || 1)}
              className="px-2 py-0.5 rounded-lg border border-slate-200 hover:border-teal-500 hover:text-teal-700 text-[11px] font-medium bg-slate-50 transition cursor-pointer"
            >
              T7 Tuần Này
            </button>
            <button
              type="button"
              onClick={() => onApplyDateSuggestion(1, tour.durationDays || 1)}
              className="px-2 py-0.5 rounded-lg border border-slate-200 hover:border-teal-500 hover:text-teal-700 text-[11px] font-medium bg-slate-50 transition cursor-pointer"
            >
              T7 Tuần Sau
            </button>
            <button
              type="button"
              onClick={() => onApplyDateSuggestion(3, tour.durationDays || 1)}
              className="px-2 py-0.5 rounded-lg border border-slate-200 hover:border-teal-500 hover:text-teal-700 text-[11px] font-medium bg-slate-50 transition cursor-pointer"
            >
              +3 Tuần
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Ngày Khởi Hành (dd/mm/yyyy) *
            </label>
            <DateInputVN
              value={quickStartDate}
              onChange={(iso) => onQuickStartDateChange(iso)}
              placeholder="dd/mm/yyyy"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Ngày Về (Tự tính) *
            </label>
            <DateInputVN
              value={quickEndDate}
              onChange={(iso) => onQuickEndDateChange(iso)}
              placeholder="dd/mm/yyyy"
            />
            {quickLengthError && (
              <p role="alert" className="mt-1 text-[11px] font-semibold text-rose-600">
                ⚠️ {quickLengthError}
              </p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Giá Vé (VNĐ) *
            </label>
            <input
              type="number"
              value={quickPrice}
              onChange={(e) => onQuickPriceChange(e.target.value)}
              placeholder="3490000"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Số Chỗ *
            </label>
            <input
              type="number"
              value={quickCapacity}
              onChange={(e) => onQuickCapacityChange(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Phân Công HDV *
            </label>
            <select
              value={quickGuide}
              onChange={(e) => onQuickGuideChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none bg-white cursor-pointer"
            >
              {guideList.length === 0 && <option value="">-- Chưa có hướng dẫn viên --</option>}
              {guideList.map((g) => (
                <option key={g.id} value={String(g.id)}>
                  {g.fullName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <button
              type="button"
              disabled={addingDeparture}
              onClick={() => onAddQuickDeparture(tour.id)}
              className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
            >
              <span>{addingDeparture ? "Đang thêm..." : "+ + Thêm Chuyến"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. DANH SÁCH CÁC CHUYẾN KHỞI HÀNH HIỆN CÓ */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <span>📑 Các Chuyến Khởi Hành ({deps.length})</span>
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-[11px] font-medium ml-2">
              <button
                type="button"
                onClick={() => onSetDepFilter("UPCOMING")}
                className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                  activeFilter === "UPCOMING"
                    ? "bg-white text-teal-700 font-bold shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Sắp Tới / Còn Hạn ({upcomingDeps.length})
              </button>
              <button
                type="button"
                onClick={() => onSetDepFilter("ALL")}
                className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                  activeFilter === "ALL"
                    ? "bg-white text-teal-700 font-bold shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Tất Cả ({deps.length})
              </button>
              {pastDeps.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSetDepFilter("PAST")}
                  className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                    activeFilter === "PAST"
                      ? "bg-white text-slate-700 font-bold shadow-2xs"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                >
                  Đã Qua ({pastDeps.length})
                </button>
              )}
            </div>
          </div>

          <Link
            href={`/manager/departures?tourId=${tour.id}`}
            className="flex items-center gap-1.5 text-xs text-teal-700 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-1.5 rounded-xl font-bold shadow-2xs transition"
            title="Mở trang Quản Lý Lịch Khởi Hành Nâng Cao"
          >
            <SlidersHorizontal size={13} />
            <span>Quản Lý Nâng Cao</span>
            <ExternalLink size={12} className="opacity-70" />
          </Link>
        </div>

        {displayedDeps.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center text-xs text-slate-400 border border-slate-100">
            {activeFilter === "UPCOMING" && deps.length > 0
              ? "Tất cả các chuyến đã khởi hành xong trong quá khứ. Hãy tạo chuyến mới bên trên!"
              : "Chưa có chuyến khởi hành nào. Hãy dùng form bên trên để thêm chuyến đầu tiên!"}
          </div>
        ) : (
          displayedDeps.map((dep) => {
            const cap = dep.capacity || 20;
            const booked = dep.bookedSeats ?? (cap - (dep.availableSeats ?? 0));
            const remaining = Math.max(0, cap - booked);
            const percent = Math.min(100, Math.round((booked / cap) * 100));
            const isPast = !isDepartureUpcoming(dep.startAt);

            return (
              <div
                key={dep.id}
                className={`bg-white rounded-2xl border p-3.5 shadow-xs flex flex-wrap items-center justify-between gap-4 transition ${
                  isPast
                    ? "border-slate-200/60 bg-slate-50/50 opacity-75"
                    : "border-slate-100 hover:border-slate-200"
                }`}
              >
                {/* Cột 1: Ngày khởi hành */}
                <div className="min-w-[130px]">
                  <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                    <span>Ngày khởi hành</span>
                    {isPast && (
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-slate-200 text-slate-600">
                        ĐÃ QUA
                      </span>
                    )}
                  </div>
                  <div className={`text-[13px] font-extrabold ${isPast ? "text-slate-600" : "text-slate-800"}`}>
                    {formatDateVN(dep.startAt)}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Đến {formatDateVN(dep.endAt)}
                  </div>
                </div>

                {/* Cột 2: Trạng thái + HDV + Progress bar */}
                <div className="flex-1 min-w-[340px] space-y-1.5">
                  <div className="flex items-center gap-3">
                    {isPast ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                        ĐÃ KẾT THÚC
                      </span>
                    ) : remaining === 0 ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-100">
                        HẾT CHỖ
                      </span>
                    ) : remaining <= 5 ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100">
                        SẮP HẾT CHỖ
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                        CÒN CHỖ
                      </span>
                    )}

                    <span className="text-xs text-slate-700 font-semibold flex items-center gap-1">
                      <User size={13} className="text-teal-600" />
                      {dep.guideName || "Chưa phân công"}
                    </span>

                    <span className="text-xs text-slate-500 font-bold ml-auto">
                      {remaining}/{cap} chỗ còn nhận
                    </span>
                  </div>

                  {/* Progress Bar & Percent text */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isPast ? "bg-slate-400" : "bg-teal-800"
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-slate-400 font-semibold shrink-0">
                      {booked} khách đã giữ chỗ ({percent}%)
                    </span>
                  </div>
                </div>

                {/* Cột 3: Giá Vé & Actions */}
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Giá vé / Khách
                    </div>
                    <div className="text-[14px] font-extrabold text-amber-600">
                      {formatVND(dep.price || tour.price || 3490000)}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/manager/departures?tourId=${tour.id}`}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-semibold transition"
                      title="Chuyển đến trang quản lý chi tiết chuyến khởi hành"
                    >
                      <Edit3 size={13} />
                      <span>Sửa</span>
                    </Link>
                    <button
                      onClick={() => onDeleteDeparture(tour.id, dep.id)}
                      className="p-1.5 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-400 transition cursor-pointer"
                      title="Xóa chuyến khởi hành"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
