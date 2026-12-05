import { ApiError } from "@/types/api";
import type { CustomerVoucher, VoucherAvailability } from "../types/voucher";
import { formatVoucherDate, getUsagePercent } from "./voucherUtils";

/**
 * Price of a child ticket compared to an adult one. The backend charges every ticket at full price
 * (`BookingServiceImpl.create`: price x ticketQuantity), so this is 1. Change it here AND in the backend if the
 * team decides on the 70% child price (see PLAN-voucher-UI.md, Feature 2, "Open point: child price").
 */
export const CHILD_PRICE_RATIO = 1;

/** Same rule as the backend, so the displayed "Tạm tính" and the voucher minimum use the same number. */
export function calculateBookingSubtotal(
  tourPrice: number,
  ticketQuantity: number,
  childQuantity: number,
): number {
  const children = Math.min(Math.max(0, childQuantity), Math.max(0, ticketQuantity));
  const adults = Math.max(0, ticketQuantity) - children;
  return Math.round(tourPrice * adults + tourPrice * CHILD_PRICE_RATIO * children);
}

/**
 * Display-only availability. The backend validates again on apply and on create.
 * Order matters: a used-up voucher is reported as used up even when the minimum isn't met either.
 */
export function getVoucherAvailability(
  voucher: Pick<
    CustomerVoucher,
    "usageLimit" | "usedCount" | "perUserLimit" | "userUsedCount" | "minOrderAmount"
  >,
  subtotal: number,
): VoucherAvailability {
  if (voucher.usageLimit != null && voucher.usedCount >= voucher.usageLimit) {
    return { available: false, reason: "USED_UP" };
  }
  if (
    voucher.perUserLimit != null &&
    voucher.userUsedCount != null &&
    voucher.userUsedCount >= voucher.perUserLimit
  ) {
    return { available: false, reason: "USER_LIMIT" };
  }
  if (subtotal < voucher.minOrderAmount) {
    return { available: false, reason: "MIN_ORDER", missingAmount: voucher.minOrderAmount - subtotal };
  }
  return { available: true };
}

type DiscountFields = Pick<
  CustomerVoucher,
  "voucherType" | "discountPercent" | "discountValue" | "maxDiscount"
>;

/** Rough discount, used to sort the list and for the mock backend. The UI shows the backend's amount after apply. */
export function estimateDiscount(voucher: DiscountFields, subtotal: number): number {
  if (subtotal <= 0) return 0;

  if (voucher.voucherType === "FIXED_AMOUNT") {
    return Math.min(voucher.discountValue ?? 0, subtotal);
  }

  const byPercent = Math.round((subtotal * (voucher.discountPercent ?? 0)) / 100);
  const capped = voucher.maxDiscount != null ? Math.min(byPercent, voucher.maxDiscount) : byPercent;
  return Math.min(capped, subtotal);
}

export interface CustomerVoucherItem {
  voucher: CustomerVoucher;
  availability: VoucherAvailability;
  estimatedDiscount: number;
}

export function buildVoucherItems(vouchers: CustomerVoucher[], subtotal: number): CustomerVoucherItem[] {
  return vouchers
    .map((voucher) => ({
      voucher,
      availability: getVoucherAvailability(voucher, subtotal),
      estimatedDiscount: estimateDiscount(voucher, subtotal),
    }))
    .sort((a, b) => {
      if (a.availability.available !== b.availability.available) return a.availability.available ? -1 : 1;
      if (a.availability.available) {
        return b.estimatedDiscount - a.estimatedDiscount || a.voucher.id - b.voucher.id;
      }
      // Unavailable: the ones closest to being usable first; used-up ones last.
      const aMissing = a.availability.missingAmount ?? Number.POSITIVE_INFINITY;
      const bMissing = b.availability.missingAmount ?? Number.POSITIVE_INFINITY;
      if (aMissing === bMissing) return a.voucher.id - b.voucher.id;
      return aMissing < bMissing ? -1 : 1;
    });
}

/** 100000 → "100k", 1000000 → "1tr", 1500000 → "1,5tr", 500 → "500đ" (like the reference voucher). */
export function formatShortMoney(amount: number): string {
  const trim = (value: number) => String(Math.round(value * 100) / 100).replace(".", ",");
  if (amount >= 1_000_000) return `${trim(amount / 1_000_000)}tr`;
  if (amount >= 1_000) return `${trim(amount / 1_000)}k`;
  return `${amount}đ`;
}

const trimPercent = (value: number | null) => String(Math.round((value ?? 0) * 100) / 100);

/** Card title: "Giảm 15% Giảm tối đa 1tr" or "Giảm 500k". */
export function formatVoucherTitle(voucher: DiscountFields): string {
  if (voucher.voucherType === "FIXED_AMOUNT") {
    return `Giảm ${formatShortMoney(voucher.discountValue ?? 0)}`;
  }
  const base = `Giảm ${trimPercent(voucher.discountPercent)}%`;
  return voucher.maxDiscount != null ? `${base} Giảm tối đa ${formatShortMoney(voucher.maxDiscount)}` : base;
}

/** "Đã dùng 39%, HSD: 31/12/2026", or only the expiry when the voucher has no usage limit. */
export function formatUsageLine(
  voucher: Pick<CustomerVoucher, "usageLimit" | "usedCount" | "validTo">,
): string {
  const expiry = `HSD: ${formatVoucherDate(voucher.validTo)}`;
  if (voucher.usageLimit == null) return expiry;
  return `Đã dùng ${getUsagePercent(voucher)}%, ${expiry}`;
}

/** Uses the customer has left (the "x10" corner badge). null when there is no per-customer limit. */
export function getRemainingUserUses(
  voucher: Pick<CustomerVoucher, "perUserLimit" | "userUsedCount">,
): number | null {
  if (voucher.perUserLimit == null) return null;
  return Math.max(0, voucher.perUserLimit - (voucher.userUsedCount ?? 0));
}

const VOUCHER_ERROR_MESSAGES: Record<string, string> = {
  VOUCHER_NOT_FOUND: "Mã giảm giá không tồn tại.",
  VOUCHER_INACTIVE: "Mã giảm giá không còn hiệu lực.",
  VOUCHER_EXPIRED: "Mã giảm giá không còn hiệu lực.",
  VOUCHER_USED_UP: "Mã giảm giá đã hết lượt sử dụng.",
  VOUCHER_ALREADY_USED: "Bạn đã dùng mã giảm giá này rồi.",
  VOUCHER_NOT_FOR_TOUR: "Mã giảm giá không áp dụng cho tour này.",
  VOUCHER_MIN_ORDER: "Đơn hàng chưa đạt giá trị tối thiểu để dùng mã.",
  VOUCHER_CONTEXT_MISSING: "Chưa có thông tin tour hoặc tổng tiền để áp dụng mã.",
  VOUCHER_DISCOUNT_MISMATCH: "Ưu đãi đã thay đổi, vui lòng kiểm tra lại số tiền trước khi thanh toán.",
};

/** True for the backend's voucher error codes (apply or create booking). */
export function isVoucherError(error: unknown): error is ApiError {
  return error instanceof ApiError && Boolean(error.code?.startsWith("VOUCHER_"));
}

export function mapVoucherError(error: unknown, fallback = "Không thể áp dụng mã giảm giá."): string {
  if (error instanceof ApiError && error.code && VOUCHER_ERROR_MESSAGES[error.code]) {
    return VOUCHER_ERROR_MESSAGES[error.code];
  }
  return error instanceof Error && error.message ? error.message : fallback;
}
