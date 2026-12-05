import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient, publicApiClient } from "@/lib/api/client";
import { authSession } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import { ApiError } from "@/types/api";
import type { VoucherPayload } from "../../types/voucher";
import { resetMockVouchers, voucherService } from "../../services/voucherService";

vi.mock("@/lib/api/client", () => ({ apiClient: vi.fn(), publicApiClient: vi.fn() }));

const payload: VoucherPayload = {
  voucherCode: "NEW10",
  tourId: 3,
  discountType: "PERCENT",
  discountPercent: 10,
  discountAmount: null,
  maxDiscount: 500_000,
  minOrderAmount: 1_000_000,
  validFrom: "2026-10-01T00:00:00.000Z",
  validTo: "2026-12-01T00:00:00.000Z",
  usageLimit: 50,
  perUserLimit: 1,
  isActive: true,
};

describe("voucherService (real API)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    env.useMockApi = false;
  });

  it("loads the manager list and normalises BigDecimal strings and missing fields", async () => {
    vi.mocked(apiClient).mockResolvedValue([
      {
        id: 1,
        voucherCode: "OLD",
        tourId: 2,
        discountPercent: "10.00",
        maxDiscount: null,
        minOrderAmount: "1000000",
        validFrom: "2026-10-01T00:00:00Z",
        validTo: "2026-11-01T00:00:00Z",
        usageLimit: null,
        usedCount: 4,
        isActive: true,
      },
    ]);

    const [voucher] = await voucherService.getVouchersForManager();

    expect(apiClient).toHaveBeenCalledWith("/api/vouchers/manager");
    expect(voucher).toMatchObject({
      discountType: "PERCENT",
      discountPercent: 10,
      discountAmount: null,
      maxDiscount: null,
      minOrderAmount: 1_000_000,
      usageLimit: null,
      perUserLimit: null,
      usedCount: 4,
    });
  });

  it("keeps an empty list empty and rethrows API errors (no fake data)", async () => {
    vi.mocked(apiClient).mockResolvedValueOnce([]);
    await expect(voucherService.getVouchersForManager()).resolves.toEqual([]);

    vi.mocked(apiClient).mockRejectedValueOnce(new ApiError("Forbidden", 403, "FORBIDDEN"));
    await expect(voucherService.getVouchersForManager()).rejects.toMatchObject({ status: 403 });
  });

  it("creates with POST /api/vouchers and the payload as JSON", async () => {
    vi.mocked(apiClient).mockResolvedValue({ id: 9, ...payload, usedCount: 0 });

    const created = await voucherService.createVoucher(payload);

    expect(apiClient).toHaveBeenCalledWith("/api/vouchers", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    expect(created.id).toBe(9);
  });

  it("updates with PUT /api/vouchers/{id}", async () => {
    vi.mocked(apiClient).mockResolvedValue({ id: 9, ...payload, usedCount: 2 });

    await voucherService.updateVoucher(9, payload);

    expect(apiClient).toHaveBeenCalledWith("/api/vouchers/9", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  });

  it("toggles with PATCH /api/vouchers/{id}/toggle-status", async () => {
    vi.mocked(apiClient).mockResolvedValue({ id: 9, ...payload, isActive: false });

    const toggled = await voucherService.toggleStatus(9);

    expect(apiClient).toHaveBeenCalledWith("/api/vouchers/9/toggle-status", { method: "PATCH" });
    expect(toggled.isActive).toBe(false);
  });

  it("deletes with DELETE /api/vouchers/{id} and rethrows the backend error", async () => {
    vi.mocked(apiClient).mockResolvedValueOnce(undefined);
    await voucherService.deleteVoucher(9);
    expect(apiClient).toHaveBeenCalledWith("/api/vouchers/9", { method: "DELETE" });

    vi.mocked(apiClient).mockRejectedValueOnce(new ApiError("In use", 409, "VOUCHER_IN_USE"));
    await expect(voucherService.deleteVoucher(9)).rejects.toMatchObject({ code: "VOUCHER_IN_USE" });
  });
});

describe("voucherService (mock mode)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    env.useMockApi = true;
    resetMockVouchers();
  });

  it("returns the seed list without calling the API", async () => {
    const list = await voucherService.getVouchersForManager();

    expect(list.length).toBeGreaterThan(0);
    expect(apiClient).not.toHaveBeenCalled();
  });

  it("creates, updates, toggles and deletes in memory", async () => {
    const before = (await voucherService.getVouchersForManager()).length;

    const created = await voucherService.createVoucher(payload);
    expect(created).toMatchObject({ voucherCode: "NEW10", usedCount: 0 });
    expect(await voucherService.getVouchersForManager()).toHaveLength(before + 1);

    const updated = await voucherService.updateVoucher(created.id, { ...payload, usageLimit: 99 });
    expect(updated.usageLimit).toBe(99);

    const toggled = await voucherService.toggleStatus(created.id);
    expect(toggled.isActive).toBe(false);

    await voucherService.deleteVoucher(created.id);
    expect(await voucherService.getVouchersForManager()).toHaveLength(before);
    expect(apiClient).not.toHaveBeenCalled();
  });

  it("rejects a duplicate code (case-insensitive) with VOUCHER_CODE_EXISTS", async () => {
    await expect(
      voucherService.createVoucher({ ...payload, voucherCode: "summer2026" }),
    ).rejects.toMatchObject({ status: 409, code: "VOUCHER_CODE_EXISTS" });
  });

  it("lets a voucher keep its own code on update but not take another voucher's code", async () => {
    const [first, second] = await voucherService.getVouchersForManager();

    await expect(
      voucherService.updateVoucher(first.id, { ...payload, voucherCode: first.voucherCode }),
    ).resolves.toMatchObject({ id: first.id });
    await expect(
      voucherService.updateVoucher(first.id, { ...payload, voucherCode: second.voucherCode }),
    ).rejects.toMatchObject({ code: "VOUCHER_CODE_EXISTS" });
  });

  it("returns 404 for an unknown id", async () => {
    await expect(voucherService.toggleStatus(99999)).rejects.toMatchObject({ status: 404 });
    await expect(voucherService.deleteVoucher(99999)).rejects.toMatchObject({ status: 404 });
  });
});

describe("voucherService customer methods (real API)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    env.useMockApi = false;
    localStorage.clear();
  });

  const rawVoucher = {
    id: 3,
    voucherCode: "SUMMER2026",
    discountType: "PERCENT",
    discountPercent: "15.00",
    maxDiscount: "1000000",
    minOrderAmount: "3000000",
    validFrom: "2026-10-01T00:00:00Z",
    validTo: "2026-12-31T00:00:00Z",
    usageLimit: 200,
    usedCount: 78,
    perUserLimit: 2,
  };
  const applyRequest = { voucherCode: "X", tourDepartureId: 1, ticketQuantity: 1, childQuantity: 0 };

  it("loads a tour's vouchers through the public client when logged out", async () => {
    vi.mocked(publicApiClient).mockResolvedValue([rawVoucher]);

    const [voucher] = await voucherService.getVouchersForTour(7);

    expect(publicApiClient).toHaveBeenCalledWith("/api/vouchers/tour/7");
    expect(apiClient).not.toHaveBeenCalled();
    expect(voucher).toMatchObject({
      voucherCode: "SUMMER2026",
      discountPercent: 15,
      maxDiscount: 1_000_000,
      minOrderAmount: 3_000_000,
      perUserLimit: 2,
      userUsedCount: null,
    });
  });

  it("uses the authenticated client when logged in, so userUsedCount comes back", async () => {
    authSession.saveTokens("access-token", "refresh-token");
    vi.mocked(apiClient).mockResolvedValue([{ ...rawVoucher, userUsedCount: 1 }]);

    const [voucher] = await voucherService.getVouchersForTour(7);

    expect(apiClient).toHaveBeenCalledWith("/api/vouchers/tour/7");
    expect(publicApiClient).not.toHaveBeenCalled();
    expect(voucher.userUsedCount).toBe(1);
  });

  it("returns an empty list as is and rethrows errors", async () => {
    vi.mocked(publicApiClient).mockResolvedValueOnce([]);
    await expect(voucherService.getVouchersForTour(7)).resolves.toEqual([]);

    vi.mocked(publicApiClient).mockRejectedValueOnce(new ApiError("down", 500));
    await expect(voucherService.getVouchersForTour(7)).rejects.toMatchObject({ status: 500 });
  });

  it("applies a voucher with POST /api/vouchers/apply and the request body only", async () => {
    vi.mocked(apiClient).mockResolvedValue({
      voucherId: 3,
      voucherCode: "SUMMER2026",
      subtotal: "4000000",
      discountAmount: "600000",
      finalAmount: "3400000",
    });
    const request = { voucherCode: "SUMMER2026", tourDepartureId: 5, ticketQuantity: 4, childQuantity: 1 };

    const result = await voucherService.applyVoucher(request, { subtotal: 4_000_000, tourId: 7 });

    expect(apiClient).toHaveBeenCalledWith("/api/vouchers/apply", {
      method: "POST",
      body: JSON.stringify(request),
    });
    expect(result).toEqual({
      voucherId: 3,
      voucherCode: "SUMMER2026",
      subtotal: 4_000_000,
      discountAmount: 600_000,
      finalAmount: 3_400_000,
    });
  });

  it("computes finalAmount when the backend leaves it out, and rethrows voucher errors", async () => {
    vi.mocked(apiClient).mockResolvedValueOnce({ voucherId: 3, voucherCode: "X", subtotal: 1000, discountAmount: 300 });
    await expect(voucherService.applyVoucher(applyRequest)).resolves.toMatchObject({ finalAmount: 700 });

    vi.mocked(apiClient).mockRejectedValueOnce(new ApiError("used up", 409, "VOUCHER_USED_UP"));
    await expect(voucherService.applyVoucher(applyRequest)).rejects.toMatchObject({ code: "VOUCHER_USED_UP" });
  });
});

describe("voucherService customer methods (mock mode)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    env.useMockApi = true;
    resetMockVouchers();
  });

  const request = (voucherCode: string) => ({
    voucherCode,
    tourDepartureId: 5,
    ticketQuantity: 2,
    childQuantity: 0,
  });

  it("lists only the valid vouchers of the tour (active and inside the time window)", async () => {
    const codes = (await voucherService.getVouchersForTour(1)).map((v) => v.voucherCode);

    expect(codes).toContain("SUMMER2026");
    expect(codes).not.toContain("FLASHDEAL20"); // expired
    expect(codes).not.toContain("WELCOME5"); // paused
    expect(codes).not.toContain("AUTUMN300"); // belongs to tour 3 and starts later
    expect(await voucherService.getVouchersForTour(999)).toEqual([]);
    expect(apiClient).not.toHaveBeenCalled();
    expect(publicApiClient).not.toHaveBeenCalled();
  });

  it("shows how many times the demo customer used a voucher", async () => {
    const tour2 = await voucherService.getVouchersForTour(2);

    expect(tour2.find((v) => v.voucherCode === "EARLYBIRD500")?.userUsedCount).toBe(1);
    expect(tour2.find((v) => v.voucherCode === "TREKSA10")?.userUsedCount).toBe(0);
  });

  it("returns the confirmed discount for a percent voucher, capped by maxDiscount", async () => {
    // SUMMER2026: 15%, max 1.000.000, min 3.000.000
    const small = await voucherService.applyVoucher(request("summer2026"), { subtotal: 4_000_000, tourId: 1 });
    expect(small).toMatchObject({ discountAmount: 600_000, finalAmount: 3_400_000, subtotal: 4_000_000 });

    const capped = await voucherService.applyVoucher(request("SUMMER2026"), { subtotal: 10_000_000, tourId: 1 });
    expect(capped).toMatchObject({ discountAmount: 1_000_000, finalAmount: 9_000_000 });
  });

  it("returns a fixed discount once the voucher is inside its time window", async () => {
    // AUTUMN300 starts in the future, so it is not valid yet.
    await expect(
      voucherService.applyVoucher(request("AUTUMN300"), { subtotal: 2_000_000, tourId: 3 }),
    ).rejects.toMatchObject({ code: "VOUCHER_EXPIRED" });

    await voucherService.updateVoucher(6, {
      voucherCode: "AUTUMN300",
      tourId: 3,
      discountType: "FIXED_AMOUNT",
      discountPercent: null,
      discountAmount: 300_000,
      maxDiscount: null,
      minOrderAmount: 1_500_000,
      validFrom: new Date(Date.now() - 86_400_000).toISOString(),
      validTo: new Date(Date.now() + 86_400_000).toISOString(),
      usageLimit: null,
      perUserLimit: 1,
      isActive: true,
    });

    await expect(
      voucherService.applyVoucher(request("AUTUMN300"), { subtotal: 2_000_000, tourId: 3 }),
    ).resolves.toMatchObject({ discountAmount: 300_000, finalAmount: 1_700_000 });
  });

  it("rejects with the documented error codes", async () => {
    const code = (name: string, context: { subtotal: number; tourId: number }) =>
      voucherService.applyVoucher(request(name), context).catch((error: { code?: string }) => error.code);

    expect(await code("NOPE", { subtotal: 9_000_000, tourId: 1 })).toBe("VOUCHER_NOT_FOUND");
    expect(await code("WELCOME5", { subtotal: 9_000_000, tourId: 1 })).toBe("VOUCHER_INACTIVE");
    expect(await code("FLASHDEAL20", { subtotal: 9_000_000, tourId: 1 })).toBe("VOUCHER_EXPIRED");
    expect(await code("SUMMER2026", { subtotal: 9_000_000, tourId: 2 })).toBe("VOUCHER_NOT_APPLICABLE");
    expect(await code("TREKSA10", { subtotal: 9_000_000, tourId: 2 })).toBe("VOUCHER_USED_UP");
    expect(await code("EARLYBIRD500", { subtotal: 9_000_000, tourId: 2 })).toBe("VOUCHER_USER_LIMIT_REACHED");
    expect(await code("SUMMER2026", { subtotal: 1_000_000, tourId: 1 })).toBe("VOUCHER_MIN_ORDER_NOT_MET");
  });

  it("lets a voucher created by the manager show up for customers", async () => {
    await voucherService.createVoucher({
      voucherCode: "NEWFORT1",
      tourId: 1,
      discountType: "PERCENT",
      discountPercent: 10,
      discountAmount: null,
      maxDiscount: null,
      minOrderAmount: 0,
      validFrom: new Date(Date.now() - 1000).toISOString(),
      validTo: new Date(Date.now() + 86_400_000).toISOString(),
      usageLimit: null,
      perUserLimit: null,
      isActive: true,
    });

    const codes = (await voucherService.getVouchersForTour(1)).map((v) => v.voucherCode);
    expect(codes).toContain("NEWFORT1");
  });
});
