"use client";

import React from "react";
import {
  Ban,
  CalendarCheck,
  CalendarX,
  CheckCircle2,
  CirclePause,
  Clock,
  History,
  Pause,
  Play,
  RotateCw,
  SquarePen,
  Ticket,
  Trash2,
} from "lucide-react";
import { formatMoney } from "@/lib/utils/money";
import type { Voucher, VoucherStatus } from "../types/voucher";
import {
  VOUCHER_STATUS_LABEL,
  describeVoucher,
  formatDiscountBadge,
  formatVoucherDate,
  getUsagePercent,
  getVoucherStatus,
} from "../utils/voucherUtils";

interface VoucherTableProps {
  loading: boolean;
  vouchers: Voucher[];
  /** Index of the first row on the current page, for the "#n" column. */
  startIndex: number;
  /** True when filters are active, to pick the right empty-state text. */
  filtered: boolean;
  tourNameOf: (voucher: Voucher) => string;
  togglingId: number | null;
  now: Date;
  onEdit: (voucher: Voucher) => void;
  onToggle: (voucher: Voucher) => void;
  onDelete: (voucher: Voucher) => void;
}

const STATUS_STYLE: Record<VoucherStatus, { className: string; icon: React.ReactNode }> = {
  RUNNING: { className: "text-slate-800", icon: <CheckCircle2 size={14} className="text-emerald-600" /> },
  UPCOMING: { className: "text-amber-700", icon: <Clock size={14} className="text-amber-500" /> },
  EXPIRED: { className: "text-rose-700", icon: <History size={14} className="text-rose-500" /> },
  USED_UP: { className: "text-rose-700", icon: <Ban size={14} className="text-rose-500" /> },
  PAUSED: { className: "text-slate-500", icon: <CirclePause size={14} className="text-slate-400" /> },
};

const iconButton =
  "w-8 h-8 rounded-full border flex items-center justify-center transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

export default function VoucherTable({
  loading,
  vouchers,
  startIndex,
  filtered,
  tourNameOf,
  togglingId,
  now,
  onEdit,
  onToggle,
  onDelete,
}: VoucherTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] text-left text-xs border-collapse">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/60 text-[12px] font-bold text-slate-600">
            <th className="px-4 py-3.5 w-14">STT</th>
            <th className="px-4 py-3.5">Mã Voucher</th>
            <th className="px-4 py-3.5">Tour Áp Dụng &amp; Chi Tiết</th>
            <th className="px-4 py-3.5">Mức Giảm &amp; ĐK</th>
            <th className="px-4 py-3.5">Thời Gian</th>
            <th className="px-4 py-3.5">Tiến Độ Dùng</th>
            <th className="px-4 py-3.5">Trạng Thái</th>
            <th className="px-4 py-3.5 text-center w-36">Thao Tác</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {loading ? (
            <tr>
              <td colSpan={8} className="py-10 text-center text-slate-400">
                <div className="flex items-center justify-center gap-2">
                  <RotateCw size={16} className="animate-spin text-teal-600" />
                  <span>Đang tải danh sách mã khuyến mãi...</span>
                </div>
              </td>
            </tr>
          ) : vouchers.length === 0 ? (
            <tr>
              <td colSpan={8} className="py-10 text-center text-slate-400">
                {filtered ? "Không có mã phù hợp bộ lọc" : "Chưa có mã khuyến mãi nào"}
              </td>
            </tr>
          ) : (
            vouchers.map((voucher, index) => {
              const status = getVoucherStatus(voucher, now);
              const statusStyle = STATUS_STYLE[status];
              const usagePercent = getUsagePercent(voucher);
              const full = voucher.usageLimit != null && voucher.usedCount >= voucher.usageLimit;
              const isFixed = voucher.discountType === "FIXED_AMOUNT";
              const tourName = tourNameOf(voucher);

              return (
                <tr key={voucher.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-4 py-4 font-bold text-slate-400 text-sm">
                    #{startIndex + index + 1}
                  </td>

                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-teal-400 bg-teal-50 px-2.5 py-1.5 font-mono text-[11px] font-bold tracking-wide text-teal-800">
                      <Ticket size={13} className="shrink-0" />
                      {voucher.voucherCode}
                    </span>
                  </td>

                  <td className="px-4 py-4 max-w-[300px]">
                    <div className="font-bold text-slate-800 text-[13px] leading-snug">{tourName}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400 leading-snug">
                      {describeVoucher(voucher)}
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                        isFixed ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {formatDiscountBadge(voucher)}
                    </span>
                    {!isFixed && voucher.maxDiscount != null && (
                      <div className="mt-1 text-[11px] text-slate-400">
                        Tối đa {formatMoney(voucher.maxDiscount)}
                      </div>
                    )}
                    <div className="mt-0.5 text-[11px] font-semibold text-teal-700">
                      {voucher.minOrderAmount > 0
                        ? `Đơn tối thiểu: ${formatMoney(voucher.minOrderAmount)}`
                        : "Không yêu cầu đơn tối thiểu"}
                    </div>
                  </td>

                  <td className="px-4 py-4 text-slate-600 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <CalendarCheck size={13} className="text-emerald-600" />
                      {formatVoucherDate(voucher.validFrom)}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <CalendarX size={13} className="text-rose-500" />
                      {formatVoucherDate(voucher.validTo)}
                    </div>
                  </td>

                  <td className="px-4 py-4 min-w-[150px]">
                    <div className="flex items-baseline justify-between gap-2 text-[11px]">
                      <span className="font-bold text-slate-700">{voucher.usedCount} đã dùng</span>
                      <span className="text-slate-400">
                        {voucher.usageLimit != null ? `Hạn: ${voucher.usageLimit}` : "Không giới hạn"}
                      </span>
                    </div>
                    {voucher.usageLimit != null && (
                      <div
                        className="mt-1.5 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden"
                        role="progressbar"
                        aria-valuenow={usagePercent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className={`h-full rounded-full ${full ? "bg-rose-500" : "bg-teal-600"}`}
                          style={{ width: `${usagePercent}%` }}
                        />
                      </div>
                    )}
                    {voucher.perUserLimit != null && (
                      <div className="mt-1 text-[10px] text-slate-400">
                        Tối đa {voucher.perUserLimit} lần / khách
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] font-extrabold ${statusStyle.className}`}
                    >
                      {statusStyle.icon}
                      {VOUCHER_STATUS_LABEL[status]}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        title="Chỉnh sửa"
                        aria-label={`Chỉnh sửa mã ${voucher.voucherCode}`}
                        onClick={() => onEdit(voucher)}
                        className={`${iconButton} border-teal-300 text-teal-700 hover:bg-teal-50`}
                      >
                        <SquarePen size={14} />
                      </button>

                      <button
                        type="button"
                        title={voucher.isActive ? "Tạm dừng" : "Kích hoạt lại"}
                        aria-label={`${voucher.isActive ? "Tạm dừng" : "Kích hoạt lại"} mã ${voucher.voucherCode}`}
                        disabled={togglingId === voucher.id}
                        onClick={() => onToggle(voucher)}
                        className={`${iconButton} border-teal-300 text-teal-700 hover:bg-teal-50`}
                      >
                        {togglingId === voucher.id ? (
                          <RotateCw size={14} className="animate-spin" />
                        ) : voucher.isActive ? (
                          <Pause size={14} />
                        ) : (
                          <Play size={14} />
                        )}
                      </button>

                      <button
                        type="button"
                        title="Xóa"
                        aria-label={`Xóa mã ${voucher.voucherCode}`}
                        onClick={() => onDelete(voucher)}
                        className={`${iconButton} border-teal-300 text-teal-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
