"use client";

import React from "react";
import { Check, RotateCw, Ticket } from "lucide-react";
import { formatMoney } from "@/lib/utils/money";
import type { CustomerVoucher, VoucherAvailability } from "../../types/voucher";
import {
  formatUsageLine,
  formatVoucherTitle,
  formatShortMoney,
  getRemainingUserUses,
} from "../../utils/customerVoucherUtils";

interface CustomerVoucherCardProps {
  voucher: CustomerVoucher;
  availability: VoucherAvailability;
  /** This voucher is the chosen one (radio checked). */
  selected: boolean;
  /** The backend confirmed the discount for the chosen voucher. */
  confirmed: boolean;
  /** A request is running for the chosen voucher. */
  applying: boolean;
  onSelect: (code: string) => void;
}

function unavailableText(availability: VoucherAvailability): string {
  switch (availability.reason) {
    case "MIN_ORDER":
      return `Mua thêm ${formatMoney(availability.missingAmount ?? 0)} để dùng mã`;
    case "USED_UP":
      return "Mã đã hết lượt sử dụng";
    case "USER_LIMIT":
      return "Bạn đã dùng hết lượt cho mã này";
    default:
      return "Chưa đủ điều kiện";
  }
}

/**
 * One voucher ticket: green stub, dashed divider, text block, radio on the right. The unavailable state is faded.
 * Stage 2 of the voucher customer UI (detailed design and content) only needs to change this file.
 */
export default function CustomerVoucherCard({
  voucher,
  availability,
  selected,
  confirmed,
  applying,
  onSelect,
}: CustomerVoucherCardProps) {
  const disabled = !availability.available;
  const remainingUses = getRemainingUserUses(voucher);

  const select = () => {
    if (!disabled) onSelect(voucher.voucherCode);
  };

  return (
    <div
      role="radio"
      aria-checked={selected}
      aria-disabled={disabled}
      aria-label={`${formatVoucherTitle(voucher)}, mã ${voucher.voucherCode}`}
      tabIndex={disabled ? -1 : 0}
      onClick={select}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          select();
        }
      }}
      className={`relative flex w-full items-stretch overflow-hidden rounded-xl border-2 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
        disabled
          ? "cursor-not-allowed border-slate-200 bg-white opacity-50 grayscale"
          : selected
            ? "cursor-pointer border-emerald-600 bg-emerald-50"
            : "cursor-pointer border-emerald-200 bg-white hover:border-emerald-400"
      }`}
    >
      <div className="flex w-[68px] shrink-0 flex-col items-center justify-center gap-1 bg-emerald-600 px-2 py-3 text-white">
        <Ticket size={22} />
        <span className="text-[9px] font-bold uppercase tracking-wide opacity-90">Voucher</span>
      </div>

      <div className="min-w-0 flex-1 border-l-2 border-dashed border-emerald-200 px-3 py-2.5">
        <div className="text-[13px] font-extrabold leading-snug text-slate-800">
          {formatVoucherTitle(voucher)}
        </div>
        <div className="mt-0.5 text-[12px] font-bold text-slate-700">
          {voucher.minOrderAmount > 0
            ? `Đơn Tối Thiểu ${formatShortMoney(voucher.minOrderAmount)}`
            : "Không yêu cầu đơn tối thiểu"}
        </div>
        <div
          className={`mt-1 text-[11px] leading-snug ${
            disabled ? "font-semibold text-slate-500" : "text-slate-500"
          }`}
        >
          {disabled ? unavailableText(availability) : formatUsageLine(voucher)}
        </div>
        {selected && confirmed && (
          <div className="mt-1 flex items-center gap-1 text-[11px] font-bold text-emerald-700">
            <Check size={12} /> Đã áp dụng
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center pr-3">
        {selected && applying ? (
          <RotateCw size={18} className="animate-spin text-emerald-600" aria-label="Đang áp dụng" />
        ) : (
          <span
            aria-hidden="true"
            className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
              selected ? "border-emerald-600 bg-emerald-600" : "border-slate-300 bg-white"
            }`}
          >
            {selected && <Check size={12} className="text-white" strokeWidth={3} />}
          </span>
        )}
      </div>

      {remainingUses !== null && (
        <span className="absolute right-1.5 top-1.5 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
          x{remainingUses}
        </span>
      )}
    </div>
  );
}
