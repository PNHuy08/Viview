import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import BookingForm from "@/features/bookings/components/BookingForm";
import { bookingService } from "@/features/bookings/services/bookingService";
import { paymentService } from "@/features/payments/services/paymentService";
import { voucherService } from "@/features/vouchers/services/voucherService";
import type { ApplyVoucherResult, CustomerVoucher } from "@/features/vouchers/types/voucher";
import { authSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { ApiError } from "@/types/api";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => ({ get: () => null }),
}));
vi.mock("@/features/bookings/services/bookingService", () => ({
  bookingService: { create: vi.fn() },
}));
vi.mock("@/features/payments/services/paymentService", () => ({
  paymentService: { create: vi.fn() },
}));
vi.mock("@/features/vouchers/services/voucherService", () => ({
  voucherService: { getVouchersForTour: vi.fn(), applyVoucher: vi.fn() },
}));

const tour = { id: 1, tourCode: "T-1", title: "Demo tour", price: 1_000_000, durationDays: 2 };
const departure = { id: 2, startAt: "2027-04-02T00:00:00Z", capacity: 10, status: "OPEN" };

const save10: CustomerVoucher = {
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
};

function seedDraft(voucher?: { voucherCode: string }) {
  sessionStorage.setItem(
    "bookingDraft",
    JSON.stringify({
      tour,
      departure,
      ticketQuantity: 2,
      childQuantity: 0,
      estimatedTotal: 2_000_000,
      ...(voucher ? { voucher } : {}),
    }),
  );
}

function logIn() {
  authSession.setUser({
    id: 1,
    fullName: "Nguyễn Văn Hào",
    email: "hao@example.com",
    phone: "0912345678",
    role: "CUSTOMER",
    permissions: [PERMISSIONS.BOOKING_CREATE, PERMISSIONS.PAYMENT_CREATE_OWN],
  });
  authSession.saveTokens("access-token", "refresh-token");
}

const applied: ApplyVoucherResult = {
  voucherId: 1,
  voucherCode: "SAVE10",
  subtotal: 2_000_000,
  discountAmount: 200_000,
  finalAmount: 1_800_000,
};

const submitButton = () => screen.getByRole("button", { name: /Xác Nhận & Thanh Toán|Đang xử lý/ });

describe("BookingForm voucher", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    push.mockReset();
    localStorage.clear();
    sessionStorage.clear();
    vi.mocked(voucherService.getVouchersForTour).mockResolvedValue([save10]);
    vi.mocked(voucherService.applyVoucher).mockResolvedValue(applied);
    vi.mocked(bookingService.create).mockResolvedValue({
      id: 77,
      userId: 1,
      departureId: 2,
      bookedAt: "2026-10-08T00:00:00Z",
      childQuantity: 0,
      ticketQuantity: 2,
      totalPrice: 1_800_000,
      status: "PENDING_PAYMENT",
      discountAmount: 200_000,
      voucherCode: "SAVE10",
    });
    vi.mocked(paymentService.create).mockResolvedValue({
      id: 5,
      status: "PENDING",
      checkoutUrl: "https://stripe.test/pay",
    } as never);
  });

  it("without a voucher: shows the plain total and sends no voucher fields", async () => {
    logIn();
    seedDraft();
    render(<BookingForm />);
    await screen.findByText("Tổng thanh toán:");

    expect(screen.getByText("2.000.000 đ")).toBeInTheDocument();
    expect(screen.queryByText(/Giảm giá \(/)).not.toBeInTheDocument();

    await waitFor(() => expect(submitButton()).toBeEnabled());
    fireEvent.click(submitButton());

    await waitFor(() => expect(bookingService.create).toHaveBeenCalled());
    expect(bookingService.create).toHaveBeenCalledWith({
      tourDepartureId: 2,
      ticketQuantity: 2,
      childQuantity: 0,
    });
  });

  it("re-applies the voucher from the draft, shows the final total, and creates the booking with it", async () => {
    logIn();
    seedDraft({ voucherCode: "SAVE10" });
    render(<BookingForm />);

    expect(await screen.findByText("Giảm giá (SAVE10)")).toBeInTheDocument();
    expect(screen.getByText("- 200.000 đ")).toBeInTheDocument();
    expect(screen.getByText("1.800.000 đ")).toBeInTheDocument();
    expect(voucherService.applyVoucher).toHaveBeenCalledWith(
      { voucherCode: "SAVE10", tourDepartureId: 2, ticketQuantity: 2, childQuantity: 0 },
      { subtotal: 2_000_000, tourId: 1 },
    );

    await waitFor(() => expect(submitButton()).toBeEnabled());
    fireEvent.click(submitButton());

    await waitFor(() => expect(paymentService.create).toHaveBeenCalledWith(77, "STRIPE"));
    expect(bookingService.create).toHaveBeenCalledWith({
      tourDepartureId: 2,
      ticketQuantity: 2,
      childQuantity: 0,
      voucherCode: "SAVE10",
      discountAmount: 200_000,
    });

    const checkout = JSON.parse(sessionStorage.getItem("lastBookingCheckout") ?? "{}");
    expect(checkout).toMatchObject({ totalPrice: 1_800_000, discountAmount: 200_000, voucherCode: "SAVE10" });
    expect(push).toHaveBeenCalledWith("/payments?bookingId=77&paymentId=5");
  });

  it("lets the customer change the voucher before paying", async () => {
    logIn();
    seedDraft({ voucherCode: "SAVE10" });
    render(<BookingForm />);
    await screen.findByText("Giảm giá (SAVE10)");

    // Clicking the chosen voucher again removes it: the plain total is back.
    fireEvent.click(screen.getByRole("radio", { name: /mã SAVE10$/ }));

    expect(screen.queryByText("Giảm giá (SAVE10)")).not.toBeInTheDocument();
    expect(screen.getByText("2.000.000 đ")).toBeInTheDocument();
  });

  it("disables the pay button while the voucher is still being confirmed", async () => {
    logIn();
    seedDraft({ voucherCode: "SAVE10" });
    vi.mocked(voucherService.applyVoucher).mockReturnValue(new Promise(() => {}));
    render(<BookingForm />);
    await screen.findByText("Tổng thanh toán:");

    await waitFor(() => expect(voucherService.applyVoucher).toHaveBeenCalled());
    expect(submitButton()).toBeDisabled();
    fireEvent.submit(submitButton().closest("form")!);
    expect(bookingService.create).not.toHaveBeenCalled();
  });

  it("drops a voucher the backend rejects on create, starts no payment, and reloads the list", async () => {
    logIn();
    seedDraft({ voucherCode: "SAVE10" });
    vi.mocked(bookingService.create).mockRejectedValue(new ApiError("used up", 409, "VOUCHER_USED_UP"));
    render(<BookingForm />);
    await screen.findByText("Giảm giá (SAVE10)");
    await waitFor(() => expect(submitButton()).toBeEnabled());

    fireEvent.click(submitButton());

    expect(await screen.findByText("Mã giảm giá đã hết lượt sử dụng.")).toBeInTheDocument();
    expect(paymentService.create).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
    expect(screen.queryByText("Giảm giá (SAVE10)")).not.toBeInTheDocument();
    expect(screen.getByText("2.000.000 đ")).toBeInTheDocument();
    await waitFor(() => expect(voucherService.getVouchersForTour).toHaveBeenCalledTimes(2));
  });

  it("keeps the old error handling for non-voucher failures", async () => {
    logIn();
    seedDraft();
    vi.mocked(bookingService.create).mockRejectedValue(new ApiError("Departure is full", 409, "DEPARTURE_FULL"));
    render(<BookingForm />);
    await screen.findByText("Tổng thanh toán:");
    await waitFor(() => expect(submitButton()).toBeEnabled());

    fireEvent.click(submitButton());

    expect(await screen.findByText("Departure is full")).toBeInTheDocument();
    expect(paymentService.create).not.toHaveBeenCalled();
  });

  it("logged out: keeps the pending voucher in the draft and sends the customer to login", async () => {
    seedDraft({ voucherCode: "SAVE10" });
    render(<BookingForm />);
    await screen.findByText("Đăng nhập để áp dụng mã SAVE10");
    expect(voucherService.applyVoucher).not.toHaveBeenCalled();

    fireEvent.change(screen.getByPlaceholderText("Nguyễn Văn Hào"), { target: { value: "Khách" } });
    fireEvent.change(screen.getByPlaceholderText("0912 345 678"), { target: { value: "0900000000" } });
    fireEvent.change(screen.getByPlaceholderText("hao.nguyen@example.com"), { target: { value: "khach@example.com" } });
    fireEvent.click(submitButton());

    await waitFor(() => expect(push).toHaveBeenCalled());
    expect(push.mock.calls[0][0]).toMatch(/^\/login\?redirect=/);
    expect(bookingService.create).not.toHaveBeenCalled();
    const draft = JSON.parse(sessionStorage.getItem("bookingDraft") ?? "{}");
    expect(draft.voucher).toEqual({ voucherCode: "SAVE10" });
    expect(draft.contactName).toBe("Khách");
  });
});
