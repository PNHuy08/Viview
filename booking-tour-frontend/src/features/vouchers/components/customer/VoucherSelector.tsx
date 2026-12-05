"use client";

import React, { useState } from "react";
import { AlertTriangle, ChevronDown, Info } from "lucide-react";
import type { VoucherSelection } from "../../hooks/useVoucherSelection";
import CustomerVoucherCard from "./CustomerVoucherCard";

/** The panel is narrow: show this many vouchers first, the rest after "Xem tất cả". */
const COLLAPSED_COUNT = 2;

interface VoucherSelectorProps {
  selection: VoucherSelection;
}

export default function VoucherSelector({ selection }: VoucherSelectorProps) {
  const [expanded, setExpanded] = useState(false);
  const {
    items,
    loading,
    loadError,
    selectedCode,
    applied,
    busy,
    pendingCode,
    applyError,
    notice,
    select,
  } = selection;

  const availableCount = items.filter((item) => item.availability.available).length;
  // The chosen voucher stays visible even when it is beyond the collapsed range.
  const visibleItems = expanded
    ? items
    : items.filter((item, index) => index < COLLAPSED_COUNT || item.voucher.voucherCode === selectedCode);

  return (
    <section aria-label="Mã giảm giá" className="mb-4">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-[13px] font-extrabold text-slate-800">Mã giảm giá</h3>
        {!loading && items.length > 0 && (
          <span className="text-[11px] font-semibold text-emerald-700">{availableCount} mã khả dụng</span>
        )}
      </div>

      {loading ? (
        <div className="space-y-2" aria-busy="true" aria-label="Đang tải mã giảm giá">
          <div className="h-[74px] animate-pulse rounded-xl bg-slate-100" />
          <div className="h-[74px] animate-pulse rounded-xl bg-slate-100" />
        </div>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 px-3 py-3 text-center text-[12px] text-slate-400">
          {loadError ? "Không tải được mã giảm giá lúc này." : "Tour này hiện chưa có mã giảm giá"}
        </p>
      ) : (
        <>
          <div role="radiogroup" aria-label="Chọn một mã giảm giá" className="space-y-2">
            {visibleItems.map((item) => {
              const isSelected = item.voucher.voucherCode === selectedCode;
              return (
                <CustomerVoucherCard
                  key={item.voucher.id}
                  voucher={item.voucher}
                  availability={item.availability}
                  selected={isSelected}
                  confirmed={isSelected && applied !== null}
                  applying={isSelected && busy}
                  onSelect={select}
                />
              );
            })}
          </div>

          {items.length > COLLAPSED_COUNT && (
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
              className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg py-1.5 text-[12px] font-bold text-emerald-700 hover:bg-emerald-50 transition cursor-pointer"
            >
              {expanded ? "Thu gọn" : `Xem tất cả (${items.length})`}
              <ChevronDown size={14} className={expanded ? "rotate-180" : ""} />
            </button>
          )}
        </>
      )}

      {pendingCode && (
        <p className="mt-2 flex items-start gap-1.5 text-[12px] font-semibold text-emerald-700">
          <Info size={14} className="mt-px shrink-0" />
          Đăng nhập để áp dụng mã {pendingCode}
        </p>
      )}

      {applyError && (
        <p role="alert" className="mt-2 flex items-start gap-1.5 text-[12px] font-semibold text-rose-600">
          <AlertTriangle size={14} className="mt-px shrink-0" />
          {applyError}
        </p>
      )}

      {notice && (
        <p role="status" className="mt-2 flex items-start gap-1.5 text-[12px] font-semibold text-amber-700">
          <Info size={14} className="mt-px shrink-0" />
          {notice}
        </p>
      )}
    </section>
  );
}
