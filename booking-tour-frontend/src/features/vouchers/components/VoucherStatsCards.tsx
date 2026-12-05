"use client";

import React from "react";
import { Tags, Ticket, WandSparkles } from "lucide-react";

interface VoucherStatsCardsProps {
  runningCount: number;
  totalUsed: number;
  totalCount: number;
  upcomingCount: number;
  /** Paused + expired + used up. */
  inactiveCount: number;
}

export default function VoucherStatsCards({
  runningCount,
  totalUsed,
  totalCount,
  upcomingCount,
  inactiveCount,
}: VoucherStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      <div className="bg-gradient-to-br from-sky-500 to-blue-600 rounded-2xl p-5 text-white shadow-sm flex justify-between items-start">
        <div>
          <div className="text-[11px] uppercase font-bold text-sky-100 tracking-wide">
            Mã đang hoạt động
          </div>
          <div className="text-2xl font-extrabold mt-1.5">{runningCount} Mã Đang Chạy</div>
          <div className="text-[11px] text-sky-100 mt-1.5">Tự động áp dụng tại giỏ thanh toán</div>
        </div>
        <Ticket size={26} className="text-white/80 shrink-0" />
      </div>

      <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-5 text-white shadow-sm flex justify-between items-start">
        <div>
          <div className="text-[11px] uppercase font-bold text-amber-100 tracking-wide">
            Lượt khách sử dụng
          </div>
          <div className="text-2xl font-extrabold mt-1.5">
            {totalUsed.toLocaleString("vi-VN")} Lượt Dùng
          </div>
          <div className="text-[11px] text-amber-100 mt-1.5">Tổng lượt dùng thành công</div>
        </div>
        <Tags size={26} className="text-white/80 shrink-0" />
      </div>

      <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl p-5 text-white shadow-sm flex justify-between items-start">
        <div>
          <div className="text-[11px] uppercase font-bold text-blue-100 tracking-wide">
            Tổng mã voucher
          </div>
          <div className="text-2xl font-extrabold mt-1.5">{totalCount} Mã Voucher</div>
          <div className="text-[11px] text-blue-100 mt-1.5">
            {upcomingCount} sắp diễn ra · {inactiveCount} tạm dừng / hết hạn
          </div>
        </div>
        <WandSparkles size={26} className="text-white/80 shrink-0" />
      </div>
    </div>
  );
}
