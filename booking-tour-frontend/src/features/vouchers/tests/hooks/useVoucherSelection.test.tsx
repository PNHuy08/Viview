import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authSession } from "@/lib/auth/session";
import { ApiError } from "@/types/api";
import { useVoucherSelection, type UseVoucherSelectionInput } from "../../hooks/useVoucherSelection";
import { voucherService } from "../../services/voucherService";
import type { ApplyVoucherResult, CustomerVoucher } from "../../types/voucher";

vi.mock("../../services/voucherService", () => ({
  voucherService: {
    getVouchersForTour: vi.fn(),
    applyVoucher: vi.fn(),
  },
}));

function makeVoucher(overrides: Partial<CustomerVoucher> = {}): CustomerVoucher {
  return {
    id: 1,
    voucherCode: "BIGMIN",
    discountType: "PERCENT",
    discountPercent: 10,
    discountAmount: null,
    maxDiscount: null,
    minOrderAmount: 2_000_000,
    validFrom: "2026-09-01T00:00:00.000Z",
    validTo: "2026-12-31T00:00:00.000Z",
    usageLimit: null,
    usedCount: 0,
    perUserLimit: null,
    userUsedCount: null,
    ...overrides,
  };
}

const bigMin = makeVoucher();
const flat = makeVoucher({
  id: 2,
  voucherCode: "FLAT100",
  discountType: "FIXED_AMOUNT",
  discountPercent: null,
  discountAmount: 100_000,
  minOrderAmount: 0,
});
const usedUp = makeVoucher({ id: 3, voucherCode: "USEDUP", minOrderAmount: 0, usageLimit: 5, usedCount: 5 });

const ONE_GUEST: UseVoucherSelectionInput = {
  tourId: 1,
  tourDepartureId: 5,
  ticketQuantity: 1,
  childQuantity: 0,
  subtotal: 1_000_000,
};
const TWO_GUESTS: UseVoucherSelectionInput = { ...ONE_GUEST, ticketQuantity: 2, subtotal: 2_000_000 };

function result(code: string, subtotal: number, discountAmount: number): ApplyVoucherResult {
  return { voucherId: 1, voucherCode: code, subtotal, discountAmount, finalAmount: subtotal - discountAmount };
}

function logIn() {
  authSession.saveTokens("access-token", "refresh-token");
}

async function renderLoaded(input: UseVoucherSelectionInput = ONE_GUEST, list = [bigMin, flat, usedUp]) {
  vi.mocked(voucherService.getVouchersForTour).mockResolvedValue(list);
  const hook = renderHook((props: UseVoucherSelectionInput) => useVoucherSelection(props), {
    initialProps: input,
  });
  await waitFor(() => expect(hook.result.current.loading).toBe(false));
  return hook;
}

describe("useVoucherSelection", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
  });

  it("loads the tour's vouchers and works out availability for the subtotal", async () => {
    const { result: hook } = await renderLoaded();

    expect(voucherService.getVouchersForTour).toHaveBeenCalledWith(1);
    const byCode = Object.fromEntries(hook.current.items.map((i) => [i.voucher.voucherCode, i.availability]));
    expect(byCode.FLAT100).toEqual({ available: true });
    expect(byCode.BIGMIN).toEqual({ available: false, reason: "MIN_ORDER", missingAmount: 1_000_000 });
    expect(byCode.USEDUP).toEqual({ available: false, reason: "USED_UP" });
    // available first
    expect(hook.current.items[0].voucher.voucherCode).toBe("FLAT100");
  });

  it("turns a voucher from unavailable to available when the subtotal reaches its minimum", async () => {
    const hook = await renderLoaded();
    const availability = () =>
      hook.result.current.items.find((i) => i.voucher.voucherCode === "BIGMIN")!.availability.available;

    expect(availability()).toBe(false);

    hook.rerender(TWO_GUESTS);

    expect(availability()).toBe(true);
  });

  it("reports a load error without breaking, and does not load without a tour", async () => {
    vi.mocked(voucherService.getVouchersForTour).mockRejectedValue(new ApiError("down", 500));
    const failing = renderHook(() => useVoucherSelection(ONE_GUEST));

    await waitFor(() => expect(failing.result.current.loadError).toBe("down"));
    expect(failing.result.current.items).toEqual([]);
    expect(failing.result.current.loading).toBe(false);

    vi.mocked(voucherService.getVouchersForTour).mockClear();
    const noTour = renderHook(() => useVoucherSelection({ ...ONE_GUEST, tourId: undefined }));
    expect(noTour.result.current.loading).toBe(false);
    expect(voucherService.getVouchersForTour).not.toHaveBeenCalled();
  });

  it("ignores a click on an unavailable voucher", async () => {
    logIn();
    const { result: hook } = await renderLoaded();

    act(() => hook.current.select("BIGMIN"));
    act(() => hook.current.select("USEDUP"));

    expect(hook.current.selectedCode).toBeNull();
    expect(voucherService.applyVoucher).not.toHaveBeenCalled();
  });

  it("applies the chosen voucher through the API and keeps the confirmed discount", async () => {
    logIn();
    vi.mocked(voucherService.applyVoucher).mockResolvedValue(result("FLAT100", 1_000_000, 100_000));
    const { result: hook } = await renderLoaded();

    act(() => hook.current.select("FLAT100"));

    await waitFor(() => expect(hook.current.applied).not.toBeNull());
    expect(voucherService.applyVoucher).toHaveBeenCalledWith(
      { voucherCode: "FLAT100", tourDepartureId: 5, ticketQuantity: 1, childQuantity: 0 },
      { subtotal: 1_000_000, tourId: 1 },
    );
    expect(hook.current.selectedCode).toBe("FLAT100");
    expect(hook.current.applied).toEqual(result("FLAT100", 1_000_000, 100_000));
    expect(hook.current.busy).toBe(false);
    expect(hook.current.pendingCode).toBeNull();
  });

  it("allows only one voucher: choosing another replaces the first", async () => {
    logIn();
    vi.mocked(voucherService.applyVoucher).mockImplementation(async ({ voucherCode }) =>
      result(voucherCode, 2_000_000, voucherCode === "BIGMIN" ? 200_000 : 100_000),
    );
    const { result: hook } = await renderLoaded(TWO_GUESTS);

    act(() => hook.current.select("FLAT100"));
    await waitFor(() => expect(hook.current.applied?.voucherCode).toBe("FLAT100"));

    act(() => hook.current.select("BIGMIN"));
    await waitFor(() => expect(hook.current.applied?.voucherCode).toBe("BIGMIN"));

    expect(hook.current.selectedCode).toBe("BIGMIN");
    expect(hook.current.applied?.discountAmount).toBe(200_000);
  });

  it("clears the choice when the selected voucher is clicked again", async () => {
    logIn();
    vi.mocked(voucherService.applyVoucher).mockResolvedValue(result("FLAT100", 1_000_000, 100_000));
    const { result: hook } = await renderLoaded();

    act(() => hook.current.select("FLAT100"));
    await waitFor(() => expect(hook.current.applied).not.toBeNull());

    act(() => hook.current.select("FLAT100"));

    expect(hook.current.selectedCode).toBeNull();
    expect(hook.current.applied).toBeNull();
  });

  it("drops the choice and explains when the backend rejects the voucher", async () => {
    logIn();
    vi.mocked(voucherService.applyVoucher).mockRejectedValue(new ApiError("x", 409, "VOUCHER_USED_UP"));
    const { result: hook } = await renderLoaded();

    act(() => hook.current.select("FLAT100"));

    await waitFor(() => expect(hook.current.applyError).toBe("Mã giảm giá đã hết lượt sử dụng."));
    expect(hook.current.selectedCode).toBeNull();
    expect(hook.current.applied).toBeNull();
    expect(hook.current.busy).toBe(false);
  });

  it("clears an applied voucher with a notice when guests are removed below its minimum", async () => {
    logIn();
    vi.mocked(voucherService.applyVoucher).mockResolvedValue(result("BIGMIN", 2_000_000, 200_000));
    const hook = await renderLoaded(TWO_GUESTS);

    act(() => hook.result.current.select("BIGMIN"));
    await waitFor(() => expect(hook.result.current.applied).not.toBeNull());
    vi.mocked(voucherService.applyVoucher).mockClear();

    hook.rerender(ONE_GUEST);

    expect(hook.result.current.selectedCode).toBeNull();
    expect(hook.result.current.applied).toBeNull();
    expect(hook.result.current.notice).toBe(
      "Mã BIGMIN đã bị bỏ chọn vì đơn hàng chưa đạt giá trị tối thiểu.",
    );
    expect(voucherService.applyVoucher).not.toHaveBeenCalled();
  });

  it("re-applies after the guest count changes, and never shows the old discount meanwhile", async () => {
    logIn();
    vi.mocked(voucherService.applyVoucher).mockImplementation(async ({ voucherCode, ticketQuantity }) =>
      result(voucherCode, ticketQuantity * 1_000_000, ticketQuantity * 50_000),
    );
    const hook = await renderLoaded(ONE_GUEST);

    act(() => hook.result.current.select("FLAT100"));
    await waitFor(() => expect(hook.result.current.applied?.discountAmount).toBe(50_000));

    hook.rerender(TWO_GUESTS);

    expect(hook.result.current.applied).toBeNull();
    expect(hook.result.current.busy).toBe(true);
    await waitFor(() => expect(hook.result.current.applied?.discountAmount).toBe(100_000));
    expect(voucherService.applyVoucher).toHaveBeenLastCalledWith(
      { voucherCode: "FLAT100", tourDepartureId: 5, ticketQuantity: 2, childQuantity: 0 },
      { subtotal: 2_000_000, tourId: 1 },
    );
    expect(hook.result.current.busy).toBe(false);
  });

  it("ignores a slow, older answer that arrives after a newer one", async () => {
    logIn();
    let resolveSlow: (value: ApplyVoucherResult) => void = () => {};
    vi.mocked(voucherService.applyVoucher).mockImplementation(({ voucherCode }) =>
      voucherCode === "BIGMIN"
        ? new Promise<ApplyVoucherResult>((resolve) => {
            resolveSlow = resolve;
          })
        : Promise.resolve(result(voucherCode, 2_000_000, 100_000)),
    );
    const { result: hook } = await renderLoaded(TWO_GUESTS);

    act(() => hook.current.select("BIGMIN")); // slow
    act(() => hook.current.select("FLAT100")); // fast, newer
    await waitFor(() => expect(hook.current.applied?.voucherCode).toBe("FLAT100"));

    await act(async () => resolveSlow(result("BIGMIN", 2_000_000, 200_000)));

    expect(hook.current.selectedCode).toBe("FLAT100");
    expect(hook.current.applied?.voucherCode).toBe("FLAT100");
    expect(hook.current.busy).toBe(false);
  });

  it("keeps the choice pending without calling the API when the customer is logged out", async () => {
    const { result: hook } = await renderLoaded();

    act(() => hook.current.select("FLAT100"));

    expect(hook.current.selectedCode).toBe("FLAT100");
    expect(hook.current.pendingCode).toBe("FLAT100");
    expect(hook.current.applied).toBeNull();
    expect(hook.current.busy).toBe(false);
    expect(voucherService.applyVoucher).not.toHaveBeenCalled();
  });

  it("applies a code restored from the draft once the list is loaded", async () => {
    logIn();
    vi.mocked(voucherService.applyVoucher).mockResolvedValue(result("FLAT100", 1_000_000, 100_000));
    vi.mocked(voucherService.getVouchersForTour).mockResolvedValue([bigMin, flat, usedUp]);

    const hook = renderHook((props: UseVoucherSelectionInput) => useVoucherSelection(props), {
      initialProps: { ...ONE_GUEST, tourId: undefined } as UseVoucherSelectionInput,
    });
    // The checkout page learns the tour and the code only after its draft is loaded.
    hook.rerender({ ...ONE_GUEST, initialCode: "FLAT100" });

    await waitFor(() => expect(hook.result.current.applied?.voucherCode).toBe("FLAT100"));
    expect(voucherService.applyVoucher).toHaveBeenCalledTimes(1);
  });

  it("drops a restored code that is not usable any more and says so", async () => {
    logIn();
    const { result: hook } = await renderLoaded({ ...ONE_GUEST, initialCode: "USEDUP" });

    await waitFor(() => expect(hook.current.notice).toBe("Mã USEDUP đã hết lượt sử dụng."));
    expect(hook.current.selectedCode).toBeNull();
    expect(voucherService.applyVoucher).not.toHaveBeenCalled();
  });

  it("drops a restored code that is no longer in the tour's list", async () => {
    logIn();
    const { result: hook } = await renderLoaded({ ...ONE_GUEST, initialCode: "GONE" });

    await waitFor(() => expect(hook.current.notice).toBe("Mã GONE không còn khả dụng."));
    expect(hook.current.selectedCode).toBeNull();
  });

  it("reloads the list on demand", async () => {
    const { result: hook } = await renderLoaded();
    expect(voucherService.getVouchersForTour).toHaveBeenCalledTimes(1);

    act(() => hook.current.reload());

    await waitFor(() => expect(voucherService.getVouchersForTour).toHaveBeenCalledTimes(2));
  });
});
