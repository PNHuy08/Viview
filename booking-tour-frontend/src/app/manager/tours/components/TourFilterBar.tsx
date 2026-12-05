"use client";

import React from "react";
import { Search } from "lucide-react";
import type { Category } from "@/features/tours/types/tour";

interface TourFilterBarProps {
  keyword: string;
  onKeywordChange: (kw: string) => void;
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  categories: Category[];
  totalFilteredCount: number;
  statusFilter: "ALL" | "ACTIVE" | "DRAFT" | "INACTIVE";
  onStatusFilterChange: (status: "ALL" | "ACTIVE" | "DRAFT" | "INACTIVE") => void;
  totalCount: number;
  activeCount: number;
  draftCount: number;
  inactiveCount: number;
}

export default function TourFilterBar({
  keyword,
  onKeywordChange,
  selectedCategory,
  onCategoryChange,
  categories,
  totalFilteredCount,
  statusFilter,
  onStatusFilterChange,
  totalCount,
  activeCount,
  draftCount,
  inactiveCount,
}: TourFilterBarProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-[280px]">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo tên tour, mã tour hoặc địa điểm..."
              value={keyword}
              onChange={(e) => onKeywordChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 bg-slate-50/50 hover:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100 cursor-pointer"
          >
            <option value="ALL">Tất Cả Danh Mục ({categories.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name} {c.isActive === false ? "(Ẩn)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="text-xs text-slate-500 font-semibold">
          Hiển thị: <span className="text-teal-700 font-bold">{totalFilteredCount} Tour</span>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
        <span className="text-xs text-slate-400 font-semibold mr-1">Trạng thái:</span>
        <button
          onClick={() => onStatusFilterChange("ALL")}
          className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
            statusFilter === "ALL" ? "bg-slate-800 text-white shadow-xs" : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          Tất Cả ({totalCount})
        </button>
        <button
          onClick={() => onStatusFilterChange("ACTIVE")}
          className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
            statusFilter === "ACTIVE"
              ? "bg-emerald-600 text-white shadow-xs"
              : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
          }`}
        >
          Đang Mở Bán ({activeCount})
        </button>
        <button
          onClick={() => onStatusFilterChange("DRAFT")}
          className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
            statusFilter === "DRAFT"
              ? "bg-amber-500 text-white shadow-xs"
              : "text-slate-600 hover:bg-amber-50 hover:text-amber-700"
          }`}
        >
          Bản Nháp DRAFT ({draftCount})
        </button>
        <button
          onClick={() => onStatusFilterChange("INACTIVE")}
          className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
            statusFilter === "INACTIVE"
              ? "bg-rose-600 text-white shadow-xs"
              : "text-slate-600 hover:bg-rose-50 hover:text-rose-700"
          }`}
        >
          Tạm Dừng ({inactiveCount})
        </button>
      </div>
    </div>
  );
}
