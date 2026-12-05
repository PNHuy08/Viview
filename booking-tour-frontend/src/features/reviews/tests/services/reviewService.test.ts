import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient, publicApiClient } from "@/lib/api/client";
import { reviewService } from "../../services/reviewService";

vi.mock("@/lib/api/client", () => ({ apiClient: vi.fn(), publicApiClient: vi.fn() }));

describe("reviewService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("fetches approved reviews for a tour", async () => {
    vi.mocked(publicApiClient).mockResolvedValue([
      { id: 1, tourId: 10, rating: 5, content: "Tuyệt vời", status: "APPROVED" },
    ]);

    const res = await reviewService.getTourReviews(10);
    expect(publicApiClient).toHaveBeenCalledWith("/api/tours/10/reviews");
    expect(res).toHaveLength(1);
  });

  it("creates a review through the endpoint", async () => {
    vi.mocked(apiClient).mockResolvedValue({ id: 8, tourId: 1, rating: 5, content: "Great", status: "APPROVED" });
    const payload = { tourId: 1, rating: 5, content: "Great" };
    await reviewService.create(payload);
    expect(apiClient).toHaveBeenCalledWith("/api/reviews", { method: "POST", body: JSON.stringify(payload) });
  });

  it("fetches admin reviews with filters", async () => {
    vi.mocked(apiClient).mockResolvedValue([]);
    await reviewService.getAdminReviews(5, "APPROVED");
    expect(apiClient).toHaveBeenCalledWith("/api/manager/reviews?rating=5&status=APPROVED");
  });

  it("updates review status", async () => {
    vi.mocked(apiClient).mockResolvedValue({ id: 5, tourId: 1, rating: 5, content: "Nice", status: "HIDDEN" });
    await reviewService.updateStatus(5, "HIDDEN");
    expect(apiClient).toHaveBeenCalledWith("/api/manager/reviews/5/status", {
      method: "PATCH",
      body: JSON.stringify({ status: "HIDDEN" }),
    });
  });

  it("removes a review", async () => {
    vi.mocked(apiClient).mockResolvedValue(undefined);
    await reviewService.remove(5);
    expect(apiClient).toHaveBeenCalledWith("/api/manager/reviews/5", { method: "DELETE" });
  });
});
