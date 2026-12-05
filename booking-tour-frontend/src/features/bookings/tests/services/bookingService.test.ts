import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api/client";
import { bookingService } from "../../services/bookingService";

vi.mock("@/lib/api/client", () => ({
  apiClient: vi.fn(),
}));

describe("bookingService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("posts a booking to the documented endpoint", async () => {
    vi.mocked(apiClient).mockResolvedValue({ 
      id: 10, 
      departureId: 5, 
      ticketQuantity: 2,
      childQuantity: 0,
      totalPrice: 5000000,
      userId: 1,
      bookedAt: "2024-01-01T00:00:00Z",
      status: "PENDING"
    });

    await bookingService.create({ tourDepartureId: 5, ticketQuantity: 2, childQuantity: 0 });

    expect(apiClient).toHaveBeenCalledWith("/api/bookings", {
      method: "POST",
      body: JSON.stringify({ tourDepartureId: 5, ticketQuantity: 2, childQuantity: 0 }),
    });
  });

  it("sends the voucher code and the confirmed discount with the booking", async () => {
    vi.mocked(apiClient).mockResolvedValue({ id: 11, totalPrice: 3_400_000, discountAmount: 600_000, voucherCode: "SUMMER2026" });
    const request = {
      tourDepartureId: 5,
      ticketQuantity: 4,
      childQuantity: 1,
      voucherCode: "SUMMER2026",
      discountAmount: 600_000,
    };

    const booking = await bookingService.create(request);

    expect(apiClient).toHaveBeenCalledWith("/api/bookings", {
      method: "POST",
      body: JSON.stringify(request),
    });
    expect(booking.totalPrice).toBe(3_400_000);
  });

  it("loads booking detail by id", async () => {
    vi.mocked(apiClient).mockResolvedValue({ 
      id: 10, 
      status: "PENDING",
      userId: 1,
      departureId: 5,
      bookedAt: "2024-01-01T00:00:00Z",
      ticketQuantity: 2,
      childQuantity: 0,
      totalPrice: 5000000
    });

    await bookingService.detail(10);

    expect(apiClient).toHaveBeenCalledWith("/api/bookings/10");
  });

  it("loads bookings for the authenticated user", async () => {
    vi.mocked(apiClient).mockResolvedValue([]);

    await bookingService.mine();

    expect(apiClient).toHaveBeenCalledWith("/api/users/me/bookings");
  });

  it("cancels an owned booking", async () => {
    vi.mocked(apiClient).mockResolvedValue({ id: 10, status: "CANCELLED" });

    await bookingService.cancel(10);

    expect(apiClient).toHaveBeenCalledWith("/api/bookings/10/cancel", { method: "POST" });
  });
});
