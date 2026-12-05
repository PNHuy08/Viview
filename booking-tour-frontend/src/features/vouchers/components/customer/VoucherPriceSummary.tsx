"use client";

import React from "react";
import { formatMoney } from "@/lib/utils/money";
import type { AppliedVoucher } from "../../types/voucher";

interface VoucherPriceSummaryProps {
  /**
   * - `panel`: lines for the "Tạm tính" box of the tour panel (it already shows the subtotal), only when a voucher is applied.
   * - `checkout`: the full "Tổng thanh toán" block of the checkout page.
   */
  variant: "panel" | "checkout";
  subtotal: number;
  applied: AppliedVoucher | null;
}

export default function VoucherPriceSummary({ variant, subtotal, applied }: VoucherPriceSummaryProps) {
  if (variant === "panel") {
    if (!applied) return null;

    return (
      <div className="mt-2.5 space-y-1 border-t border-dashed border-slate-200 pt-2.5 text-[13px]">
        <div className="flex items-center justify-between font-semibold text-emerald-700">
          <span>Giảm giá ({applied.voucherCode})</span>
          <span>- {formatMoney(applied.discountAmount)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-800">Tổng thanh toán</span>
          <span className="text-[17px] font-black text-slate-900">{formatMoney(applied.finalAmount)}</span>
        </div>
        <p className="text-[11px] text-slate-400">Số tiền giảm được xác nhận lại khi tạo đơn.</p>
      </div>
    );
  }

  if (!applied) {
    return (
      <div className="flex items-center justify-between" style={{ marginBottom: "20px" }}>
        <span style={{ fontSize: "15px", fontWeight: 700, color: "#0f172a" }}>Tổng thanh toán:</span>
        <span style={{ fontSize: "22px", fontWeight: 900, color: "#0f766e", letterSpacing: "-0.5px" }}>
          {formatMoney(subtotal)}
        </span>
      </div>
    );
  }

  return (
    <div style={{ marginBottom: "20px" }}>
      <div className="flex items-center justify-between text-[13px] text-slate-600">
        <span>Tạm tính</span>
        <span className="font-semibold text-slate-800">{formatMoney(applied.subtotal)}</span>
      </div>
      <div className="mt-1.5 flex items-center justify-between text-[13px] font-semibold text-emerald-700">
        <span>Giảm giá ({applied.voucherCode})</span>
        <span>- {formatMoney(applied.discountAmount)}</span>
      </div>
      <div className="my-3 border-t border-dashed border-slate-200" />
      <div className="flex items-center justify-between">
        <span style={{ fontSize: "15px", fontWeight: 700, color: "#0f172a" }}>Tổng thanh toán:</span>
        <span style={{ fontSize: "22px", fontWeight: 900, color: "#0f766e", letterSpacing: "-0.5px" }}>
          {formatMoney(applied.finalAmount)}
        </span>
      </div>
      <p className="mt-1 text-[11px] text-slate-400">Số tiền giảm được xác nhận lại khi tạo đơn.</p>
    </div>
  );
}
