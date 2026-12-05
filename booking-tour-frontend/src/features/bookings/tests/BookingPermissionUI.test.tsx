import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import BookingPanel from "@/features/tours/components/BookingPanel";
import { authSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

// The panel now lists the tour's vouchers; keep these permission tests off the network.
vi.mock("@/features/vouchers/services/voucherService", () => ({
  voucherService: {
    getVouchersForTour: vi.fn().mockResolvedValue([]),
    applyVoucher: vi.fn(),
  },
}));

const tour = {
  id: 1,
  title: "Demo tour",
  price: 1000000,
  durationDays: 2,
};

const departure = {
  id: 2,
  startAt: "2026-10-10T00:00:00Z",
  capacity: 10,
  status: "OPEN",
};

describe("Booking UI permission checks", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("disables booking for an authenticated user without booking/payment creation permissions", () => {
    authSession.setUser({
      id: 1,
      fullName: "Customer",
      email: "customer@example.com",
      role: "CUSTOMER",
      permissions: [],
    });
    authSession.saveTokens("access-token", "refresh-token");

    render(<BookingPanel tour={tour as any} departures={[departure as any]} />);

    expect(screen.getByRole("button", { name: /gửi yêu cầu/i })).toBeDisabled();
  });

  it("allows booking when both creation permissions are present", () => {
    authSession.setUser({
      id: 1,
      fullName: "Customer",
      email: "customer@example.com",
      role: "CUSTOMER",
      permissions: [
        PERMISSIONS.BOOKING_CREATE,
        PERMISSIONS.PAYMENT_CREATE_OWN,
      ],
    });
    authSession.saveTokens("access-token", "refresh-token");

    render(<BookingPanel tour={tour as any} departures={[departure as any]} />);

    expect(screen.getByRole("button", { name: /gửi yêu cầu/i })).toBeEnabled();
  });
});
