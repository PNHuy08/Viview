"use client";

import React from "react";
import { Search, RotateCw, Filter, UserCheck, Compass, CheckCircle } from "lucide-react";

interface GuideFilterBarProps {
  searchKeyword: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  onRefresh: () => void;
  loading: boolean;
  totalGuides: number;
  availableGuides: number;
  onTourGuides: number;
}

export default function GuideFilterBar({
  searchKeyword,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onRefresh,
  loading,
  totalGuides,
  availableGuides,
  onTourGuides,
}: GuideFilterBarProps) {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-slate-100 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between mb-6">
      {/* Search Bar */}
      <div className="relative flex-1">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <Search size={18} />
        </div>
        <input
          type="text"
          value={searchKeyword}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm kiếm hướng dẫn viên theo tên, SĐT, email... (Ctrl + K)"
          className="w-full pl-10 pr-20 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
        />
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-xs font-semibold text-slate-500 bg-slate-200/70 border border-slate-300/80 rounded-md">
            Ctrl K
          </kbd>
        </div>
      </div>

      {/* Filter Tabs & Refresh */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => onStatusFilterChange("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              statusFilter === "ALL"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Tất cả ({totalGuides})
          </button>
          <button
            type="button"
            onClick={() => onStatusFilterChange("AVAILABLE")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              statusFilter === "AVAILABLE"
                ? "bg-emerald-50 text-emerald-700 shadow-xs"
                : "text-slate-600 hover:text-emerald-700"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Sẵn sàng ({availableGuides})
          </button>
          <button
            type="button"
            onClick={() => onStatusFilterChange("ON_TOUR")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              statusFilter === "ON_TOUR"
                ? "bg-amber-50 text-amber-700 shadow-xs"
                : "text-slate-600 hover:text-amber-700"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            Đang dẫn đoàn ({onTourGuides})
          </button>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          title="Làm mới dữ liệu"
          className="p-2.5 text-slate-600 hover:text-teal-600 hover:bg-teal-50 border border-slate-200 rounded-xl transition-all disabled:opacity-50"
        >
          <RotateCw size={17} className={loading ? "animate-spin text-teal-600" : ""} />
        </button>
      </div>
    </div>
  );
}
