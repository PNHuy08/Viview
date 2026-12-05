import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import BookingPanel from "@/features/tours/components/BookingPanel";
import { authSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { ApiError } from "@/types/api";
import { voucherService } from "../services/voucherService";
import type { ApplyVoucherResult, CustomerVoucher } from "../types/voucher";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));
vi.mock("../services/voucherService", () => ({
  voucherService: {
    getVouchersForTour: vi.fn(),
    applyVoucher: vi.fn(),
  },
}));

const tour = { id: 1, title: "Demo tour", price: 1_000_000, durationDays: 2 };
const departure = { id: 2, startAt: "2027-04-02T00:00:00Z", capacity: 10, status: "OPEN" };

const voucher = (overrides: Partial<CustomerVoucher>): CustomerVoucher => ({
  id: 1,
  voucherCode: "SAVE10",
  discountType: "PERCENT",
  discountPercent: 10,
  discountAmount: null,
  maxDiscount: null,
  minOrderAmount: 2_000_000,
  validFrom: "2026-01-01T00:00:00.000Z",
  validTo: "2030-12-31T00:00:00.000Z",
  usageLimit: null,
  usedCount: 0,
  perUserLimit: null,
  userUsedCount: null,
  ...overrides,
});

const needsTwo = voucher({ id: 1, voucherCode: "SAVE10" });
const noMin = voucher({
  id: 2,
  voucherCode: "FLAT50",
  discountType: "FIXED_AMOUNT",
  discountPercent: null,
  discountAmount: 50_000,
  minOrderAmount: 0,
});

function logIn() {
  authSession.setUser({
    id: 1,
    fullName: "Customer",
    email: "customer@example.com",
    role: "CUSTOMER",
    permissions: [PERMISSIONS.BOOKING_CREATE, PERMISSIONS.PAYMENT_CREATE_OWN],
  });
  authSession.saveTokens("access-token", "refresh-token");
}

const radio = (code: string) => screen.getByRole("radio", { name: new RegExp(`mã ${code}$`) });

async function renderPanel() {
  render(<BookingPanel tour={tour as never} departures={[departure as never]} />);
  await screen.findByRole("radiogroup");
}

describe("BookingPanel voucher selector", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    push.mockReset();
    localStorage.clear();
    sessionStorage.clear();
    vi.mocked(voucherService.getVouchersForTour).mockResolvedValue([needsTwo, noMin]);
    vi.mocked(voucherService.applyVoucher).mockImplementation(
      async ({ voucherCode, ticketQuantity }): Promise<ApplyVoucherResult> => {
        const subtotal = ticketQuantity * 1_000_000;
        const discountAmount = voucherCode === "SAVE10" ? subtotal / 10 : 50_000;
        return { voucherId: 1, voucherCode, subtotal, discountAmount, finalAmount: subtotal - discountAmount };
      },
    );
  });

  it("puts the voucher section between the subtotal box and the submit button", async () => {
    await renderPanel();

    const section = screen.getByRole("region", { name: "Mã giảm giá" });
    const subtotal = screen.getByText("Tạm tính");
    const submit = screen.getByRole("button", { name: /gửi yêu cầu/i });

    expect(subtotal.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(section.compareDocumentPosition(submit) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("makes a voucher available as soon as the guests bring the subtotal to its minimum", async () => {
    await renderPanel();

    // 1 adult = 1.000.000: SAVE10 needs 2.000.000
    expect(radio("SAVE10")).toHaveAttribute("aria-disabled", "true");
    expect(within(radio("SAVE10")).getByText(/Mua thêm 1\.000\.000 đ để dùng mã/)).toBeInTheDocument();
    expect(radio("FLAT50")).toHaveAttribute("aria-disabled", "false");

    fireEvent.click(screen.getByLabelText("Tăng vé người lớn"));

    expect(radio("SAVE10")).toHaveAttribute("aria-disabled", "false");
    expect(screen.getByText("2 mã khả dụng")).toBeInTheDocument();
  });

  it("applies the chosen voucher and shows the backend's discount and final total", async () => {
    logIn();
    await renderPanel();
    fireEvent.click(screen.getByLabelText("Tăng vé người lớn"));

    fireEvent.click(radio("SAVE10"));

    expect(await screen.findByText("Giảm giá (SAVE10)")).toBeInTheDocument();
    expect(screen.getByText("- 200.000 đ")).toBeInTheDocument();
    expect(screen.getByText("1.800.000 đ")).toBeInTheDocument();
    expect(voucherService.applyVoucher).toHaveBeenCalledWith(
      { voucherCode: "SAVE10", tourDepartureId: 2, ticketQuantity: 2, childQuantity: 0 },
      { subtotal: 2_000_000, tourId: 1 },
    );
    expect(radio("SAVE10")).toHaveAttribute("aria-checked", "true");
  });

  it("lets only one voucher be chosen: another replaces it, and clicking it again clears it", async () => {
    logIn();
    await renderPanel();
    fireEvent.click(screen.getByLabelText("Tăng vé người lớn"));

    fireEvent.click(radio("SAVE10"));
    await screen.findByText("Giảm giá (SAVE10)");

    fireEvent.click(radio("FLAT50"));
    await screen.findByText("Giảm giá (FLAT50)");
    expect(screen.queryByText("Giảm giá (SAVE10)")).not.toBeInTheDocument();
    expect(radio("SAVE10")).toHaveAttribute("aria-checked", "false");
    expect(radio("FLAT50")).toHaveAttribute("aria-checked", "true");

    fireEvent.click(radio("FLAT50"));
    expect(screen.queryByText(/Giảm giá \(/)).not.toBeInTheDocument();
    expect(radio("FLAT50")).toHaveAttribute("aria-checked", "false");
  });

  it("clears the chosen voucher with a notice when guests are removed below its minimum", async () => {
    logIn();
    await renderPanel();
    fireEvent.click(screen.getByLabelText("Tăng vé người lớn"));
    fireEvent.click(radio("SAVE10"));
    await screen.findByText("Giảm giá (SAVE10)");

    fireEvent.click(screen.getByLabelText("Giảm vé người lớn"));

    expect(screen.queryByText("Giảm giá (SAVE10)")).not.toBeInTheDocument();
    expect(radio("SAVE10")).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("status")).toHaveTextContent("Mã SAVE10 đã bị bỏ chọn");
  });

  it("carries the applied voucher in the booking draft to the checkout page", async () => {
    logIn();
    await renderPanel();
    fireEvent.click(screen.getByLabelText("Tăng vé người lớn"));
    fireEvent.click(radio("SAVE10"));
    await screen.findByText("Giảm giá (SAVE10)");

    fireEvent.click(screen.getByRole("button", { name: /gửi yêu cầu/i }));

    const draft = JSON.parse(sessionStorage.getItem("bookingDraft") ?? "{}");
    expect(draft.ticketQuantity).toBe(2);
    expect(draft.estimatedTotal).toBe(2_000_000);
    expect(draft.voucher).toMatchObject({ voucherCode: "SAVE10", discountAmount: 200_000, finalAmount: 1_800_000 });
    expect(push).toHaveBeenCalledWith("/bookings/new?tourId=1&departureId=2");
  });

  it("keeps a voucher chosen while logged out as pending, without calling the API", async () => {
    await renderPanel();

    fireEvent.click(radio("FLAT50"));

    expect(screen.getByText("Đăng nhập để áp dụng mã FLAT50")).toBeInTheDocument();
    expect(voucherService.applyVoucher).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /gửi yêu cầu/i }));
    const draft = JSON.parse(sessionStorage.getItem("bookingDraft") ?? "{}");
    expect(draft.voucher).toEqual({ voucherCode: "FLAT50" });
  });

  it("shows the backend's error and drops the voucher when apply fails", async () => {
    logIn();
    vi.mocked(voucherService.applyVoucher).mockRejectedValue(new ApiError("x", 409, "VOUCHER_USED_UP"));
    await renderPanel();

    fireEvent.click(radio("FLAT50"));

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Mã giảm giá đã hết lượt sử dụng."),
    );
    expect(radio("FLAT50")).toHaveAttribute("aria-checked", "false");
  });
});
