"use client";

import React from "react";
import { Image as ImageIcon, Compass, Mountain } from "lucide-react";

interface MediaStatsCardsProps {
  totalCount: number;
  tourCount: number;
  placeCount: number;
}

export default function MediaStatsCards({
  totalCount,
  tourCount,
  placeCount,
}: MediaStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Card 1: Tổng Số Hình Ảnh */}
      <div className="bg-gradient-to-r from-sky-500 to-blue-600 rounded-2xl p-5 text-white shadow-sm flex items-center justify-between">
        <div className="space-y-1">
          <div className="text-[11px] uppercase font-bold tracking-wider text-sky-100">
            TỔNG SỐ HÌNH ẢNH
          </div>
          <div className="text-2xl font-black tracking-tight">{totalCount} Hình Ảnh</div>
          <div className="text-[11.5px] text-sky-100 flex items-center gap-1">
            <span>☁</span>
            <span>Lưu trữ trên CDN tốc độ cao</span>
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0 shadow-inner">
          <ImageIcon size={24} className="text-white" />
        </div>
      </div>

      {/* Card 2: Ảnh Tour Mở Bán */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-5 text-white shadow-sm flex items-center justify-between">
        <div className="space-y-1">
          <div className="text-[11px] uppercase font-bold tracking-wider text-emerald-100">
            ẢNH TOUR MỞ BÁN
          </div>
          <div className="text-2xl font-black tracking-tight">{tourCount} Ảnh Tour</div>
          <div className="text-[11.5px] text-emerald-100 flex items-center gap-1">
            <span>✓</span>
            <span>Gắn trực tiếp vào các tour du lịch</span>
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0 shadow-inner">
          <Compass size={24} className="text-white" />
        </div>
      </div>

      {/* Card 3: Ảnh Địa Điểm Tham Quan */}
      <div className="bg-gradient-to-r from-indigo-600 to-blue-700 rounded-2xl p-5 text-white shadow-sm flex items-center justify-between">
        <div className="space-y-1">
          <div className="text-[11px] uppercase font-bold tracking-wider text-indigo-100">
            ẢNH ĐỊA ĐIỂM THAM QUAN
          </div>
          <div className="text-2xl font-black tracking-tight">{placeCount} Ảnh Danh Thắng</div>
          <div className="text-[11.5px] text-indigo-100 flex items-center gap-1">
            <span>🖼</span>
            <span>Hình ảnh chất lượng cao sắc nét</span>
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0 shadow-inner">
          <Mountain size={24} className="text-white" />
        </div>
      </div>
    </div>
  );
}
