import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api/client";
import { paymentService } from "../../services/paymentService";

vi.mock("@/lib/api/client", () => ({ apiClient: vi.fn() }));

describe("paymentService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("creates payment for a booking", async () => {
    vi.mocked(apiClient).mockResolvedValue({
      id: 7,
      bookingId: 4,
      status: "PENDING",
      paymentMethod: "STRIPE",
      checkoutUrl: "https://checkout.stripe.test/session",
      expiresAt: 1234567890,
    });

    const result = await paymentService.create(4, "STRIPE");

    expect(apiClient).toHaveBeenCalledWith("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        bookingId: 4,
        paymentMethod: "STRIPE",
      }),
    });

    expect(result.id).toBe(7);
    expect(result.status).toBe("PENDING");
    expect(result.paymentMethod).toBe("STRIPE");
    expect(result.checkoutUrl).toBe(
      "https://checkout.stripe.test/session"
    );
  });
});
