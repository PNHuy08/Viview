import { describe, expect, it } from "vitest";
import type { Voucher, VoucherFormValues } from "../../types/voucher";
import {
  describeVoucher,
  emptyVoucherForm,
  formatDiscountBadge,
  getUsagePercent,
  getVoucherStatus,
  isoToLocalInput,
  toFormValues,
  toVoucherPayload,
  validateVoucherForm,
} from "../../utils/voucherUtils";

const NOW = new Date("2026-10-08T05:00:00.000Z");

function makeVoucher(overrides: Partial<Voucher> = {}): Voucher {
  return {
    id: 1,
    voucherCode: "SUMMER2026",
    tourId: 1,
    discountType: "PERCENT",
    discountPercent: 15,
    discountAmount: null,
    maxDiscount: 1_000_000,
    minOrderAmount: 3_000_000,
    validFrom: "2026-09-01T00:00:00.000Z",
    validTo: "2026-12-31T00:00:00.000Z",
    usageLimit: 200,
    perUserLimit: 2,
    usedCount: 78,
    isActive: true,
    ...overrides,
  };
}

function makeForm(overrides: Partial<VoucherFormValues> = {}): VoucherFormValues {
  return {
    voucherCode: "SUMMER2026",
    tourId: "1",
    discountType: "PERCENT",
    discountPercent: "15",
    discountAmount: "",
    maxDiscount: "",
    minOrderAmount: "",
    validFrom: "2026-10-01T08:00",
    validTo: "2026-11-01T08:00",
    usageLimit: "",
    perUserLimit: "",
    isActive: true,
    ...overrides,
  };
}

describe("getVoucherStatus", () => {
  it("is RUNNING inside the window with uses left", () => {
    expect(getVoucherStatus(makeVoucher(), NOW)).toBe("RUNNING");
  });

  it("is PAUSED when inactive, even if it is also expired", () => {
    const voucher = makeVoucher({ isActive: false, validTo: "2026-01-01T00:00:00.000Z" });
    expect(getVoucherStatus(voucher, NOW)).toBe("PAUSED");
  });

  it("is EXPIRED after validTo, and still RUNNING exactly at validTo", () => {
    const voucher = makeVoucher({ validTo: NOW.toISOString() });
    expect(getVoucherStatus(voucher, NOW)).toBe("RUNNING");
    expect(getVoucherStatus(voucher, new Date(NOW.getTime() + 1))).toBe("EXPIRED");
  });

  it("is USED_UP when usedCount reaches usageLimit", () => {
    expect(getVoucherStatus(makeVoucher({ usageLimit: 80, usedCount: 80 }), NOW)).toBe("USED_UP");
  });

  it("never is USED_UP without a usage limit", () => {
    expect(getVoucherStatus(makeVoucher({ usageLimit: null, usedCount: 9999 }), NOW)).toBe("RUNNING");
  });

  it("is UPCOMING before validFrom", () => {
    expect(getVoucherStatus(makeVoucher({ validFrom: "2026-11-01T00:00:00.000Z" }), NOW)).toBe("UPCOMING");
  });

  it("reports EXPIRED before USED_UP", () => {
    const voucher = makeVoucher({ validTo: "2026-01-01T00:00:00.000Z", usageLimit: 5, usedCount: 5 });
    expect(getVoucherStatus(voucher, NOW)).toBe("EXPIRED");
  });
});

describe("getUsagePercent", () => {
  it("is 0 without a limit and caps at 100", () => {
    expect(getUsagePercent({ usageLimit: null, usedCount: 10 })).toBe(0);
    expect(getUsagePercent({ usageLimit: 200, usedCount: 78 })).toBe(39);
    expect(getUsagePercent({ usageLimit: 10, usedCount: 15 })).toBe(100);
  });
});

describe("formatDiscountBadge / describeVoucher", () => {
  it("shows a percent badge and a fixed-amount badge", () => {
    expect(formatDiscountBadge(makeVoucher())).toBe("GIẢM 15%");
    expect(
      formatDiscountBadge(
        makeVoucher({ discountType: "FIXED_AMOUNT", discountPercent: null, discountAmount: 500_000 }),
      ),
    ).toBe(`GIẢM ${(500_000).toLocaleString("vi-VN")} Đ`);
  });

  it("mentions the cap and minimum only when present", () => {
    const money = (n: number) => `${n.toLocaleString("vi-VN")} đ`;
    expect(describeVoucher(makeVoucher())).toBe(
      `Giảm 15% tối đa ${money(1_000_000)} cho đơn từ ${money(3_000_000)}`,
    );
    expect(describeVoucher(makeVoucher({ maxDiscount: null, minOrderAmount: 0 }))).toBe("Giảm 15%");
    expect(describeVoucher(makeVoucher({ maxDiscount: null, minOrderAmount: 0 }), "Fansipan")).toBe(
      "Giảm 15% cho tour Fansipan",
    );
  });
});

describe("validateVoucherForm", () => {
  it("accepts a valid percent voucher and a valid fixed voucher", () => {
    expect(validateVoucherForm(makeForm())).toEqual({});
    expect(
      validateVoucherForm(makeForm({ discountType: "FIXED_AMOUNT", discountPercent: "", discountAmount: "500000" })),
    ).toEqual({});
  });

  it("checks the code: required, pattern and length", () => {
    expect(validateVoucherForm(makeForm({ voucherCode: "  " })).voucherCode).toBeDefined();
    expect(validateVoucherForm(makeForm({ voucherCode: "BAD CODE" })).voucherCode).toBeDefined();
    expect(validateVoucherForm(makeForm({ voucherCode: "A".repeat(51) })).voucherCode).toBeDefined();
    expect(validateVoucherForm(makeForm({ voucherCode: "a".repeat(50) })).voucherCode).toBeUndefined();
    expect(validateVoucherForm(makeForm({ voucherCode: "early-bird_5" })).voucherCode).toBeUndefined();
  });

  it("requires a tour", () => {
    expect(validateVoucherForm(makeForm({ tourId: "" })).tourId).toBeDefined();
  });

  it("checks the percent bounds and decimals", () => {
    expect(validateVoucherForm(makeForm({ discountPercent: "" })).discountPercent).toBeDefined();
    expect(validateVoucherForm(makeForm({ discountPercent: "0" })).discountPercent).toBeDefined();
    expect(validateVoucherForm(makeForm({ discountPercent: "100.5" })).discountPercent).toBeDefined();
    expect(validateVoucherForm(makeForm({ discountPercent: "12.345" })).discountPercent).toBeDefined();
    expect(validateVoucherForm(makeForm({ discountPercent: "100" })).discountPercent).toBeUndefined();
    expect(validateVoucherForm(makeForm({ discountPercent: "12.5" })).discountPercent).toBeUndefined();
  });

  it("only checks the fields of the chosen discount type", () => {
    const fixed = validateVoucherForm(
      makeForm({ discountType: "FIXED_AMOUNT", discountPercent: "999", discountAmount: "" }),
    );
    expect(fixed.discountAmount).toBeDefined();
    expect(fixed.discountPercent).toBeUndefined();
  });

  it("checks maxDiscount and minOrderAmount", () => {
    expect(validateVoucherForm(makeForm({ maxDiscount: "0" })).maxDiscount).toBeDefined();
    expect(validateVoucherForm(makeForm({ maxDiscount: "" })).maxDiscount).toBeUndefined();
    expect(validateVoucherForm(makeForm({ minOrderAmount: "-1" })).minOrderAmount).toBeDefined();
    expect(validateVoucherForm(makeForm({ minOrderAmount: "0" })).minOrderAmount).toBeUndefined();
  });

  it("requires validTo to be after validFrom", () => {
    expect(validateVoucherForm(makeForm({ validTo: "2026-10-01T08:00" })).validTo).toBeDefined();
    expect(validateVoucherForm(makeForm({ validTo: "2026-09-01T08:00" })).validTo).toBeDefined();
    expect(validateVoucherForm(makeForm({ validFrom: "" })).validFrom).toBeDefined();
  });

  it("checks usageLimit against usedCount on edit", () => {
    expect(validateVoucherForm(makeForm({ usageLimit: "0" })).usageLimit).toBeDefined();
    expect(validateVoucherForm(makeForm({ usageLimit: "1.5" })).usageLimit).toBeDefined();
    expect(validateVoucherForm(makeForm({ usageLimit: "10" }), { usedCount: 11 }).usageLimit).toBeDefined();
    expect(validateVoucherForm(makeForm({ usageLimit: "10" }), { usedCount: 10 }).usageLimit).toBeUndefined();
  });

  it("checks perUserLimit", () => {
    expect(validateVoucherForm(makeForm({ perUserLimit: "0" })).perUserLimit).toBeDefined();
    expect(validateVoucherForm(makeForm({ perUserLimit: "2" })).perUserLimit).toBeUndefined();
  });
});

describe("payload conversion", () => {
  it("turns empty optional fields into null and drops the other type's fields", () => {
    const payload = toVoucherPayload(makeForm({ voucherCode: " early5 " }));
    expect(payload).toMatchObject({
      voucherCode: "EARLY5",
      tourId: 1,
      discountType: "PERCENT",
      discountPercent: 15,
      discountAmount: null,
      maxDiscount: null,
      minOrderAmount: 0,
      usageLimit: null,
      perUserLimit: null,
      isActive: true,
    });

    const fixed = toVoucherPayload(
      makeForm({
        discountType: "FIXED_AMOUNT",
        discountPercent: "10",
        discountAmount: "500000",
        maxDiscount: "999",
      }),
    );
    expect(fixed).toMatchObject({ discountPercent: null, discountAmount: 500000, maxDiscount: null });
  });

  it("sends the dates as ISO Instants of the local time", () => {
    const payload = toVoucherPayload(makeForm());
    expect(payload.validFrom).toBe(new Date("2026-10-01T08:00").toISOString());
    expect(payload.validTo).toBe(new Date("2026-11-01T08:00").toISOString());
  });

  it("round-trips a voucher through the form", () => {
    const voucher = makeVoucher();
    const form = toFormValues(voucher);
    expect(form.validFrom).toBe(isoToLocalInput(voucher.validFrom));
    expect(form.maxDiscount).toBe("1000000");
    expect(form.discountAmount).toBe("");

    const payload = toVoucherPayload(form);
    expect(payload).toMatchObject({
      voucherCode: "SUMMER2026",
      discountPercent: 15,
      maxDiscount: 1_000_000,
      minOrderAmount: 3_000_000,
      usageLimit: 200,
      perUserLimit: 2,
    });
    expect(payload.validFrom).toBe(new Date(voucher.validFrom).toISOString());
  });

  it("starts a new form as an active percent voucher on the given tour", () => {
    const form = emptyVoucherForm(7);
    expect(form).toMatchObject({ tourId: "7", discountType: "PERCENT", isActive: true });
    expect(validateVoucherForm({ ...form, voucherCode: "NEW1", discountPercent: "10" })).toEqual({});
  });
});
