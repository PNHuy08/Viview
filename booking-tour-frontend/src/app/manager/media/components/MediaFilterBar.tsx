"use client";

import React from "react";
import { Search, Plus } from "lucide-react";
import type { TourCard } from "@/features/tours/types/tour";

interface MediaFilterBarProps {
  searchKeyword: string;
  onSearchChange: (kw: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (cat: string) => void;
  tourIdFilter: string;
  onTourIdFilterChange: (tourId: string) => void;
  toursList: TourCard[];
  onOpenAddModal: () => void;
}

export default function MediaFilterBar({
  searchKeyword,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  tourIdFilter,
  onTourIdFilterChange,
  toursList,
  onOpenAddModal,
}: MediaFilterBarProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2">
          <span className="text-base">🖼</span>
          <h2 className="text-sm font-bold text-slate-800">
            Thư Viện & Kho Hình Ảnh Tour Du Lịch
          </h2>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Quản lý ảnh đại diện, banner tour và hình ảnh các điểm tham quan trên website.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Quick Search */}
        <div className="relative min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo tên hình ảnh..."
            value={searchKeyword}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:bg-white focus:border-[#006b5b] focus:ring-2 focus:ring-[#006b5b]/10 focus:outline-none"
          />
        </div>

        {/* Filter Type Dropdown */}
        <select
          value={categoryFilter}
          onChange={(e) => onCategoryFilterChange(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:bg-white focus:border-[#006b5b] focus:ring-2 focus:ring-[#006b5b]/10 focus:outline-none cursor-pointer"
        >
          <option value="ALL">Tất Cả Loại Ảnh</option>
          <option value="TOUR">Ảnh Tour Mở Bán</option>
          <option value="PLACE">Ảnh Địa Điểm Tham Quan</option>
          <option value="BANNER">Ảnh Banner & Quảng Cáo</option>
        </select>

        {/* Filter Tour Dropdown */}
        <select
          value={tourIdFilter}
          onChange={(e) => onTourIdFilterChange(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:bg-white focus:border-[#006b5b] focus:ring-2 focus:ring-[#006b5b]/10 focus:outline-none cursor-pointer max-w-[220px]"
        >
          <option value="ALL">📁 Tất Cả Gói Tour ({toursList.length} tour)</option>
          {toursList.map((t) => (
            <option key={t.id} value={String(t.id)}>
              📁 tours/{t.id}/ ({t.tourCode})
            </option>
          ))}
        </select>

        {/* Add New Image Button */}
        <button
          onClick={onOpenAddModal}
          className="flex items-center gap-2 px-4 py-2 bg-[#006b5b] hover:bg-[#005246] text-white rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
        >
          <Plus size={15} />
          <span>Thêm Hình Ảnh Mới</span>
        </button>
      </div>
    </div>
  );
}
