"use client";

import React from "react";
import { Calendar, CheckCircle2, Percent, Users } from "lucide-react";

interface DepartureStatsCardsProps {
  totalDepartures: number;
  openDepartures: number;
  totalCapacity: number;
  tourCount: number;
}

export default function DepartureStatsCards({
  totalDepartures,
  openDepartures,
  totalCapacity,
  tourCount,
}: DepartureStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-4 text-white shadow-sm flex justify-between items-center">
        <div>
          <div className="text-[11px] uppercase font-bold text-blue-200">Tổng Chuyến Đi</div>
          <div className="text-2xl font-extrabold mt-1">{totalDepartures} Chuyến</div>
          <div className="text-[11px] text-blue-200">Trải dài trên {tourCount} tour</div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
          <Calendar size={20} />
        </div>
      </div>

      <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl p-4 text-white shadow-sm flex justify-between items-center">
        <div>
          <div className="text-[11px] uppercase font-bold text-emerald-200">Đoàn Đang Mở Bán</div>
          <div className="text-2xl font-extrabold mt-1">{openDepartures} Đoàn</div>
          <div className="text-[11px] text-emerald-200">Sẵn sàng nhận khách</div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
          <CheckCircle2 size={20} />
        </div>
      </div>

      <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl p-4 text-white shadow-sm flex justify-between items-center">
        <div>
          <div className="text-[11px] uppercase font-bold text-amber-200">Tỷ Lệ Lấp Đầy TB</div>
          <div className="text-2xl font-extrabold mt-1">68%</div>
          <div className="text-[11px] text-amber-200">Tỷ lệ giữ chỗ ổn định</div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
          <Percent size={20} />
        </div>
      </div>

      <div className="bg-gradient-to-br from-cyan-600 to-cyan-700 rounded-2xl p-4 text-white shadow-sm flex justify-between items-center">
        <div>
          <div className="text-[11px] uppercase font-bold text-cyan-200">Tổng Sức Chứa</div>
          <div className="text-2xl font-extrabold mt-1">{totalCapacity} Chỗ</div>
          <div className="text-[11px] text-cyan-200">Toàn bộ các đoàn</div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
          <Users size={20} />
        </div>
      </div>
    </div>
  );
}
