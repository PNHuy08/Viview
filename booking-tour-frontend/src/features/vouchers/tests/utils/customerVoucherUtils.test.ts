import { describe, expect, it } from "vitest";
import { ApiError } from "@/types/api";
import type { CustomerVoucher } from "../../types/voucher";
import {
  CHILD_PRICE_RATIO,
  buildVoucherItems,
  calculateBookingSubtotal,
  estimateDiscount,
  formatShortMoney,
  formatUsageLine,
  formatVoucherTitle,
  getRemainingUserUses,
  getVoucherAvailability,
  isVoucherError,
  mapVoucherError,
} from "../../utils/customerVoucherUtils";

function makeVoucher(overrides: Partial<CustomerVoucher> = {}): CustomerVoucher {
  return {
    id: 1,
    voucherCode: "SUMMER2026",
    discountType: "PERCENT",
    discountPercent: 15,
    discountAmount: null,
    maxDiscount: 1_000_000,
    minOrderAmount: 3_000_000,
    validFrom: "2026-09-01T00:00:00.000Z",
    validTo: "2026-12-31T00:00:00.000Z",
    usageLimit: 200,
    usedCount: 78,
    perUserLimit: 2,
    userUsedCount: 0,
    ...overrides,
  };
}

describe("calculateBookingSubtotal", () => {
  it("prices every ticket like the backend (price x ticketQuantity)", () => {
    expect(CHILD_PRICE_RATIO).toBe(1);
    expect(calculateBookingSubtotal(1_000_000, 1, 0)).toBe(1_000_000);
    expect(calculateBookingSubtotal(1_000_000, 3, 1)).toBe(3_000_000);
  });

  it("never goes negative or counts more children than tickets", () => {
    expect(calculateBookingSubtotal(1_000_000, 0, 0)).toBe(0);
    expect(calculateBookingSubtotal(1_000_000, 2, 5)).toBe(2_000_000);
  });
});

describe("getVoucherAvailability", () => {
  it("is unavailable below the minimum and reports how much is missing", () => {
    expect(getVoucherAvailability(makeVoucher(), 2_200_000)).toEqual({
      available: false,
      reason: "MIN_ORDER",
      missingAmount: 800_000,
    });
  });

  it("switches Unavailable → Available when the subtotal reaches the minimum (boundary included)", () => {
    const voucher = makeVoucher({ minOrderAmount: 2_000_000 });

    expect(getVoucherAvailability(voucher, 1_000_000).available).toBe(false);
    expect(getVoucherAvailability(voucher, 1_999_999).available).toBe(false);
    expect(getVoucherAvailability(voucher, 2_000_000)).toEqual({ available: true });
    expect(getVoucherAvailability(voucher, 3_000_000)).toEqual({ available: true });
  });

  it("is available at any subtotal when there is no minimum", () => {
    expect(getVoucherAvailability(makeVoucher({ minOrderAmount: 0 }), 0).available).toBe(true);
  });

  it("is unavailable when the total usage limit is reached, but not without a limit", () => {
    expect(getVoucherAvailability(makeVoucher({ usageLimit: 80, usedCount: 80 }), 9_000_000)).toEqual({
      available: false,
      reason: "USED_UP",
    });
    expect(getVoucherAvailability(makeVoucher({ usageLimit: null, usedCount: 9999 }), 9_000_000).available).toBe(
      true,
    );
  });

  it("is unavailable when the customer used it up, and ignores the limit when the count is unknown", () => {
    expect(getVoucherAvailability(makeVoucher({ perUserLimit: 1, userUsedCount: 1 }), 9_000_000)).toEqual({
      available: false,
      reason: "USER_LIMIT",
    });
    expect(getVoucherAvailability(makeVoucher({ perUserLimit: 1, userUsedCount: null }), 9_000_000).available).toBe(
      true,
    );
    expect(getVoucherAvailability(makeVoucher({ perUserLimit: 1, userUsedCount: undefined }), 9_000_000).available).toBe(
      true,
    );
  });

  it("reports used up before user limit before minimum", () => {
    const voucher = makeVoucher({ usageLimit: 1, usedCount: 1, perUserLimit: 1, userUsedCount: 1 });
    expect(getVoucherAvailability(voucher, 0).reason).toBe("USED_UP");
    expect(getVoucherAvailability({ ...voucher, usageLimit: null }, 0).reason).toBe("USER_LIMIT");
    expect(getVoucherAvailability({ ...voucher, usageLimit: null, perUserLimit: null }, 0).reason).toBe("MIN_ORDER");
  });
});

describe("estimateDiscount", () => {
  it("applies the percent with and without a cap", () => {
    expect(estimateDiscount(makeVoucher({ maxDiscount: null }), 4_000_000)).toBe(600_000);
    expect(estimateDiscount(makeVoucher({ maxDiscount: 500_000 }), 4_000_000)).toBe(500_000);
    expect(estimateDiscount(makeVoucher({ maxDiscount: 1_000_000 }), 4_000_000)).toBe(600_000);
  });

  it("gives a fixed amount, never more than the subtotal", () => {
    const fixed = makeVoucher({ discountType: "FIXED_AMOUNT", discountPercent: null, discountAmount: 500_000 });
    expect(estimateDiscount(fixed, 3_000_000)).toBe(500_000);
    expect(estimateDiscount(fixed, 300_000)).toBe(300_000);
    expect(estimateDiscount(fixed, 0)).toBe(0);
  });
});

describe("buildVoucherItems", () => {
  it("lists available vouchers first by biggest discount, then unavailable ones closest to usable", () => {
    const small = makeVoucher({ id: 1, voucherCode: "SMALL", discountPercent: 5, maxDiscount: null, minOrderAmount: 0 });
    const big = makeVoucher({ id: 2, voucherCode: "BIG", discountPercent: 20, maxDiscount: null, minOrderAmount: 0 });
    const near = makeVoucher({ id: 3, voucherCode: "NEAR", minOrderAmount: 3_500_000 });
    const far = makeVoucher({ id: 4, voucherCode: "FAR", minOrderAmount: 9_000_000 });
    const usedUp = makeVoucher({ id: 5, voucherCode: "USEDUP", usageLimit: 1, usedCount: 1 });

    const items = buildVoucherItems([far, usedUp, small, near, big], 3_000_000);

    expect(items.map((item) => item.voucher.voucherCode)).toEqual(["BIG", "SMALL", "NEAR", "FAR", "USEDUP"]);
    expect(items.map((item) => item.availability.available)).toEqual([true, true, false, false, false]);
  });
});

describe("formatting", () => {
  it("shortens money like the reference voucher", () => {
    expect(formatShortMoney(100_000)).toBe("100k");
    expect(formatShortMoney(8_000)).toBe("8k");
    expect(formatShortMoney(1_000_000)).toBe("1tr");
    expect(formatShortMoney(1_500_000)).toBe("1,5tr");
    expect(formatShortMoney(2_000_000)).toBe("2tr");
    expect(formatShortMoney(500)).toBe("500đ");
  });

  it("builds the card title for percent (with and without a cap) and fixed vouchers", () => {
    expect(formatVoucherTitle(makeVoucher())).toBe("Giảm 15% Giảm tối đa 1tr");
    expect(formatVoucherTitle(makeVoucher({ maxDiscount: null }))).toBe("Giảm 15%");
    expect(formatVoucherTitle(makeVoucher({ discountPercent: 12.5, maxDiscount: null }))).toBe("Giảm 12.5%");
    expect(
      formatVoucherTitle(makeVoucher({ discountType: "FIXED_AMOUNT", discountPercent: null, discountAmount: 500_000 })),
    ).toBe("Giảm 500k");
  });

  it("builds the usage line, with only the expiry when there is no limit", () => {
    expect(formatUsageLine(makeVoucher({ usageLimit: 200, usedCount: 78 }))).toMatch(/^Đã dùng 39%, HSD: \d{2}\/\d{2}\/\d{4}$/);
    expect(formatUsageLine(makeVoucher({ usageLimit: null }))).toMatch(/^HSD: \d{2}\/\d{2}\/\d{4}$/);
  });

  it("counts the uses a customer has left", () => {
    expect(getRemainingUserUses(makeVoucher({ perUserLimit: 3, userUsedCount: 1 }))).toBe(2);
    expect(getRemainingUserUses(makeVoucher({ perUserLimit: 3, userUsedCount: undefined }))).toBe(3);
    expect(getRemainingUserUses(makeVoucher({ perUserLimit: 1, userUsedCount: 4 }))).toBe(0);
    expect(getRemainingUserUses(makeVoucher({ perUserLimit: null }))).toBeNull();
  });
});

describe("voucher errors", () => {
  it("maps known backend codes to Vietnamese messages", () => {
    expect(mapVoucherError(new ApiError("x", 409, "VOUCHER_USED_UP"))).toBe("Mã giảm giá đã hết lượt sử dụng.");
    expect(mapVoucherError(new ApiError("x", 409, "VOUCHER_USER_LIMIT_REACHED"))).toBe(
      "Bạn đã dùng hết số lần cho phép của mã này.",
    );
    expect(mapVoucherError(new ApiError("x", 409, "VOUCHER_MIN_ORDER_NOT_MET"))).toBe(
      "Đơn hàng chưa đạt giá trị tối thiểu để dùng mã.",
    );
    expect(mapVoucherError(new ApiError("x", 409, "VOUCHER_DISCOUNT_MISMATCH"))).toMatch(/Ưu đãi đã thay đổi/);
    expect(mapVoucherError(new ApiError("x", 404, "VOUCHER_NOT_FOUND"))).toBe("Mã giảm giá không còn hiệu lực.");
  });

  it("falls back to the backend message, then to the default", () => {
    expect(mapVoucherError(new ApiError("Backend says no", 500, "SOMETHING"))).toBe("Backend says no");
    expect(mapVoucherError("oops")).toBe("Không thể áp dụng mã giảm giá.");
  });

  it("recognises voucher error codes only", () => {
    expect(isVoucherError(new ApiError("x", 409, "VOUCHER_USED_UP"))).toBe(true);
    expect(isVoucherError(new ApiError("x", 409, "DEPARTURE_FULL"))).toBe(false);
    expect(isVoucherError(new Error("VOUCHER_USED_UP"))).toBe(false);
  });
});
