"use client";

import React from "react";
import { RefreshCw } from "lucide-react";
import TourSearchSelect from "@/components/shared/TourSearchSelect";
import type { TourCard } from "@/features/tours/types/tour";
import type { DiscountType, VoucherStatus } from "../types/voucher";
import { VOUCHER_STATUS_LABEL } from "../utils/voucherUtils";

export type DiscountTypeFilter = "ALL" | DiscountType;
export type StatusFilter = "ALL" | VoucherStatus;

interface VoucherFilterBarProps {
  tours: TourCard[];
  selectedTourId: string;
  onTourChange: (tourId: string) => void;
  discountType: DiscountTypeFilter;
  onDiscountTypeChange: (value: DiscountTypeFilter) => void;
  status: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  loading: boolean;
  onRefresh: () => void;
}

const selectClass =
  "rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-slate-300 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer";

export default function VoucherFilterBar({
  tours,
  selectedTourId,
  onTourChange,
  discountType,
  onDiscountTypeChange,
  status,
  onStatusChange,
  loading,
  onRefresh,
}: VoucherFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="w-56 min-w-[180px]">
        <TourSearchSelect
          tours={tours}
          value={selectedTourId}
          allowAll
          allLabel="Tất Cả Tour"
          onChange={(val) => onTourChange(String(val))}
        />
      </div>

      <select
        aria-label="Lọc theo loại giảm"
        value={discountType}
        onChange={(e) => onDiscountTypeChange(e.target.value as DiscountTypeFilter)}
        className={selectClass}
      >
        <option value="ALL">Tất Cả Loại Giảm</option>
        <option value="PERCENT">Giảm theo %</option>
        <option value="FIXED_AMOUNT">Giảm số tiền cố định</option>
      </select>

      <select
        aria-label="Lọc theo trạng thái"
        value={status}
        onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
        className={selectClass}
      >
        <option value="ALL">Tất Cả Trạng Thái</option>
        {(Object.keys(VOUCHER_STATUS_LABEL) as VoucherStatus[]).map((key) => (
          <option key={key} value={key}>
            {VOUCHER_STATUS_LABEL[key]}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition disabled:opacity-60 cursor-pointer"
      >
        <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
        Làm Mới
      </button>
    </div>
  );
}
