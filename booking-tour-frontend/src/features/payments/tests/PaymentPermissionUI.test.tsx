import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PaymentCenter from "@/features/payments/components/PaymentCenter";
import PaymentDetail from "@/features/payments/components/PaymentDetail";
import { authSession } from "@/lib/auth/session";

const { detail } = vi.hoisted(() => ({
  detail: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("bookingId=7"),
}));

vi.mock("@/features/bookings/services/bookingService", () => ({
  bookingService: {
    detail,
  },
}));

vi.mock("qrcode.react", () => ({
  QRCodeSVG: () => <div />,
}));

describe("Payment UI permission checks", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    detail.mockReset();
  });

  it("does not load payment booking data without PAYMENT_VIEW_OWN", async () => {
    authSession.setUser({
      id: 1,
      fullName: "Customer",
      email: "customer@example.com",
      role: "CUSTOMER",
      permissions: [],
    });

    render(<PaymentCenter />);
    render(<PaymentDetail paymentId={7} />);

    expect(screen.getAllByText("Bạn không có quyền xem hoặc tạo thanh toán cho booking của mình.")).toHaveLength(2);
    await waitFor(() => expect(detail).not.toHaveBeenCalled());
  });
});
