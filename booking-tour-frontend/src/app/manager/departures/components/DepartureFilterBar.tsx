"use client";

import React from "react";
import { Search, Plus } from "lucide-react";
import TourSearchSelect from "@/components/shared/TourSearchSelect";
import type { TourCard } from "@/features/tours/types/tour";

interface DepartureFilterBarProps {
  searchKeyword: string;
  onSearchChange: (kw: string) => void;
  selectedTourId: string;
  onTourSelect: (tourId: string) => void;
  tours: TourCard[];
  timeFilter: "UPCOMING" | "ALL" | "PAST";
  onTimeFilterChange: (f: "UPCOMING" | "ALL" | "PAST") => void;
  upcomingCount: number;
  totalCount: number;
  onOpenCreateModal: () => void;
}

export default function DepartureFilterBar({
  searchKeyword,
  onSearchChange,
  selectedTourId,
  onTourSelect,
  tours,
  timeFilter,
  onTimeFilterChange,
  upcomingCount,
  totalCount,
  onOpenCreateModal,
}: DepartureFilterBarProps) {
  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3 flex-1">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo mã đoàn, tour, HDV..."
            value={searchKeyword}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-teal-500 focus:outline-none"
          />
        </div>

        <div className="w-64 min-w-[200px]">
          <TourSearchSelect
            tours={tours}
            value={selectedTourId}
            allowAll
            allLabel="Tất Cả Các Tour"
            onChange={(val) => onTourSelect(String(val))}
          />
        </div>

        {/* Time Filter Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          <button
            type="button"
            onClick={() => onTimeFilterChange("UPCOMING")}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              timeFilter === "UPCOMING"
                ? "bg-white text-teal-800 shadow-2xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Sắp Tới / Còn Hạn ({upcomingCount})
          </button>
          <button
            type="button"
            onClick={() => onTimeFilterChange("ALL")}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              timeFilter === "ALL"
                ? "bg-white text-teal-800 shadow-2xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Tất Cả ({totalCount})
          </button>
          <button
            type="button"
            onClick={() => onTimeFilterChange("PAST")}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              timeFilter === "PAST"
                ? "bg-white text-slate-700 shadow-2xs"
                : "text-slate-400 hover:text-slate-700"
            }`}
          >
            Đã Qua Ngày ({Math.max(0, totalCount - upcomingCount)})
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenCreateModal}
        className="flex items-center gap-1.5 px-4 py-2 bg-[#0f766e] hover:bg-[#115e59] text-white rounded-xl text-xs font-semibold shrink-0 transition cursor-pointer"
      >
        <Plus size={15} /> Thêm Chuyến Khởi Hành
      </button>
    </div>
  );
}
