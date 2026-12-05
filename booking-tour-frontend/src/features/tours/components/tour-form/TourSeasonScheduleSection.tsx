"use client";

import React from "react";
import type { Season } from "../../types/tour";
import { ChevronDown } from "lucide-react";
import { seasonBadgeText, seasonEmoji } from "../../utils/season";

// TODO(next task): the "Lịch Trình & Thời Lượng Tour" box below (start / end date, duration, weekdays, live preview)
// moves to the Tour Departure form. To reuse it, restore these imports and the schedule props:
//   import { useState, useMemo } from "react";
//   import { Calendar, Clock, RotateCw } from "lucide-react";
//   import { WEEKDAYS, formatDateVN, getDayOfWeekVN } from "../../utils/tourDateUtils";

interface TourSeasonScheduleSectionProps {
  seasons: Season[];
  /** "" = nothing selected yet (seasons still loading). */
  seasonId: number | "";
  selectedSeason?: Season;
  seasonsError?: string | null;
  isEdit?: boolean;
  onSeasonChange: (val: string) => void;
  // Schedule props: only used by the commented-out box below.
  startDate?: string;
  endDate?: string;
  durationDays?: number;
  selectedDays?: string[];
  isStartInSeason?: boolean;
  generatedDepartures?: Array<{
    startAt: string;
    endAt: string;
    startDateVN: string;
    endDateVN: string;
    dayName: string;
  }>;
  onStartDateChange?: (val: string) => void;
  onEndDateChange?: (val: string) => void;
  onDurationChange?: (days: number) => void;
  onToggleDay?: (key: string) => void;
  onSelectAllDays?: () => void;
  onSelectWeekend?: () => void;
  onSetWholeSeason?: () => void;
  onSet1Month?: () => void;
  onSet2Months?: () => void;
  onSetSingleTrip?: () => void;
}

export default function TourSeasonScheduleSection({
  seasons,
  seasonId,
  selectedSeason,
  seasonsError,
  onSeasonChange,
}: TourSeasonScheduleSectionProps) {
  //   const [showAllDepartures, setShowAllDepartures] = useState(false);
  //
  //   const daySummaryText = useMemo(() => {
  //     if (selectedDays.length === 7) return "Hàng ngày (Tất cả các ngày trong tuần)";
  //     if (selectedDays.length === 0) return "Chưa chọn ngày định kỳ";
  //     const mapped = WEEKDAYS.filter((w) => selectedDays.includes(w.key)).map(
  //       (w) => w.full
  //     );
  //     return `Hàng tuần: ${mapped.join(", ")}`;
  //   }, [selectedDays]);
  //
  //   const durationBadgeText = useMemo(() => {
  //     if (durationDays === 1) return "1 NGÀY (TRONG NGÀY)";
  //     return `${durationDays} NGÀY ${durationDays - 1} ĐÊM (${durationDays} NGÀY)`;
  //   }, [durationDays]);

  return (
    <div className="space-y-4">
      {/* MÙA DU LỊCH CHÍNH CỦA TOUR (mỗi tour có đúng một mùa chính; "Quanh Năm" là mặc định) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <span>🗓️ Mùa Du Lịch Trong Năm</span> <span className="text-rose-500">*</span>
          </label>
          {selectedSeason && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
              <span>📅</span> {seasonBadgeText(selectedSeason)}
            </span>
          )}
        </div>

        <div className="relative">
          <select
            required
            disabled={seasons.length === 0}
            className="w-full appearance-none rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 bg-white cursor-pointer transition font-medium pr-8 disabled:cursor-not-allowed disabled:bg-slate-50"
            value={seasonId}
            onChange={(e) => onSeasonChange(e.target.value)}
          >
            {seasons.map((s) => (
              <option key={s.id} value={s.id}>
                {seasonEmoji(s)} {s.name}
              </option>
            ))}
          </select>
          <ChevronDown
            size={15}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
        </div>

        {seasonsError && (
          <p className="text-[11px] font-semibold text-rose-600">{seasonsError}</p>
        )}
      </div>

      {/* TODO(next task): move this box to the Tour Departure form (commented out, not deleted).
      <div className="rounded-2xl border border-teal-200/90 bg-teal-50/20 p-4 space-y-3.5">
        <!-- Box Header -->
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <Calendar size={14} className="text-teal-700" />
            <span>Lịch Trình & Thời Lượng Tour</span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-0.5 text-[10px] font-extrabold text-teal-800">
            <Clock size={11} /> {durationBadgeText}
          </span>
        </div>

        <!-- Row 1: Ngày bắt đầu mở bán, Thời lượng mỗi chuyến, Đến ngày -->
        <div className={`grid grid-cols-1 gap-3 ${isEdit ? "" : "sm:grid-cols-3"}`}>
          {!isEdit && (
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Ngày Bắt Đầu Mở Bán <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              required
              className={`w-full rounded-xl border p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 transition ${selectedSeason && !isStartInSeason
                ? "border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-100"
                : "border-slate-200 bg-white focus:border-teal-500 focus:ring-teal-100"
                }`}
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
            />
            <p className={`mt-1 text-[11px] font-semibold flex items-center gap-1 ${selectedSeason && !isStartInSeason ? "text-rose-600" : "text-teal-700"
              }`}>
              📅 {getDayOfWeekVN(startDate)}, <b>{formatDateVN(startDate)}</b>
            </p>
          </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Thời Lượng Mỗi Chuyến <span className="text-rose-500">*</span>
            </label>
            <select
              className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 cursor-pointer"
              value={durationDays}
              onChange={(e) => onDurationChange(Number(e.target.value))}
            >
              <option value={1}>1 Ngày (Trong ngày)</option>
              <option value={2}>2 Ngày 1 Đêm</option>
              <option value={3}>3 Ngày 2 Đêm</option>
              <option value={4}>4 Ngày 3 Đêm</option>
              <option value={5}>5 Ngày 4 Đêm</option>
              <option value={6}>6 Ngày 5 Đêm</option>
              <option value={7}>7 Ngày 6 Đêm</option>
            </select>
            <p className="mt-1 text-[11px] font-semibold text-slate-500">
              ⏱️ {durationDays} ngày {Math.max(0, durationDays - 1)} đêm
            </p>
          </div>

          {!isEdit && (
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Đến Ngày (Kết Thúc Đợt) <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              required
              className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
            />
            <p className="mt-1 text-[11px] font-semibold text-teal-700 flex items-center gap-1">
              📅 {getDayOfWeekVN(endDate)}, <b>{formatDateVN(endDate)}</b>
            </p>
          </div>
          )}
        </div>

        <!-- Row 2: Khởi hành vào các thứ trong tuần -->
        {!isEdit && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
              <RotateCw size={12} className="text-teal-700" />
              Khởi hành vào các thứ trong tuần:
            </span>
            <span className="text-[11px] font-bold text-teal-800">
              {daySummaryText}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {WEEKDAYS.map((w) => {
              const active = selectedDays.includes(w.key);
              return (
                <button
                  key={w.key}
                  type="button"
                  onClick={() => onToggleDay(w.key)}
                  className={`h-7 w-8 rounded-lg text-xs font-bold transition border cursor-pointer ${active
                    ? "bg-teal-700 text-white border-teal-700 shadow-xs"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                >
                  {w.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={onSelectAllDays}
              className="h-7 px-2.5 rounded-lg text-[11px] font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            >
              Hàng ngày
            </button>

            <button
              type="button"
              onClick={onSelectWeekend}
              className="h-7 px-2.5 rounded-lg text-[11px] font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            >
              Cuối tuần (T6, T7, CN)
            </button>
          </div>
        </div>
        )}

        <!-- LIVE PREVIEW: DANH SÁCH CHUYẾN ĐI SẼ TỰ ĐỘNG SINH
        {!isEdit && generatedDepartures.length > 0 && (
          <div className="rounded-xl border border-teal-200 bg-white p-3 space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-teal-900 flex items-center gap-1">
                <span>✨</span> Tự động tạo <b>{generatedDepartures.length} chuyến khởi hành</b> (Từ {formatDateVN(startDate)} đến {formatDateVN(endDate)}):
              </span>
              {generatedDepartures.length > 4 && (
                <button
                  type="button"
                  onClick={() => setShowAllDepartures(!showAllDepartures)}
                  className="text-[10px] font-bold text-teal-700 hover:text-teal-800 hover:underline cursor-pointer"
                >
                  {showAllDepartures ? "Thu gọn ▲" : `Xem tất cả ${generatedDepartures.length} chuyến ▼`}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1">
              {(showAllDepartures ? generatedDepartures : generatedDepartures.slice(0, 4)).map((dep, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-[11px] bg-slate-50 border border-slate-200/80 px-2.5 py-1.5 rounded-lg text-slate-700"
                >
                  <span className="font-bold text-teal-800">
                    #{idx + 1}. {dep.dayName}
                  </span>
                  <span className="text-slate-600 font-semibold">
                    {dep.startDateVN} ➔ {dep.endDateVN}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )} -->

      </div>
      */}
    </div>
  );
}
