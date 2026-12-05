import { describe, it, expect, vi, beforeEach } from "vitest";
import { guideApi } from "../api/guideApi";
import { apiClient } from "@/lib/api/client";
import type { GuideDeparture } from "../types/guide";

vi.mock("@/lib/api/client", () => ({
  apiClient: vi.fn(),
}));

describe("guideApi", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches assigned departures for current tour guide", async () => {
    const mockDepartures: GuideDeparture[] = [
      {
        departureId: 1,
        departureCode: "DEP-1-001",
        tourId: 1,
        tourCode: "TOUR-001",
        tourTitle: "Khám Phá Vịnh Hạ Long",
        durationDays: 3,
        startAt: "2026-10-10T08:00:00Z",
        endAt: "2026-10-12T17:00:00Z",
        capacity: 20,
        bookedSeats: 18,
        status: "OPEN",
      },
    ];

    vi.mocked(apiClient).mockResolvedValue(mockDepartures);

    const result = await guideApi.getMyDepartures();

    expect(apiClient).toHaveBeenCalledWith("/api/guide/departures", {
      method: "GET",
    });
    expect(result).toEqual(mockDepartures);
  });

  it("starts departure and returns in-progress departure", async () => {
    const inProgressDeparture: GuideDeparture = {
      departureId: 1,
      departureCode: "DEP-1-001",
      tourId: 1,
      tourCode: "TOUR-001",
      tourTitle: "Khám Phá Vịnh Hạ Long",
      durationDays: 3,
      startAt: "2026-10-10T08:00:00Z",
      endAt: "2026-10-12T17:00:00Z",
      capacity: 20,
      bookedSeats: 18,
      status: "IN_PROGRESS",
    };

    vi.mocked(apiClient).mockResolvedValue(inProgressDeparture);

    const result = await guideApi.startDeparture(1);

    expect(apiClient).toHaveBeenCalledWith("/api/guide/departures/1/start", {
      method: "PATCH",
    });
    expect(result.status).toBe("IN_PROGRESS");
  });

  it("marks departure as complete and returns updated departure", async () => {
    const completedDeparture: GuideDeparture = {
      departureId: 1,
      departureCode: "DEP-1-001",
      tourId: 1,
      tourCode: "TOUR-001",
      tourTitle: "Khám Phá Vịnh Hạ Long",
      durationDays: 3,
      startAt: "2026-10-10T08:00:00Z",
      endAt: "2026-10-12T17:00:00Z",
      capacity: 20,
      bookedSeats: 18,
      status: "COMPLETED",
    };

    vi.mocked(apiClient).mockResolvedValue(completedDeparture);

    const result = await guideApi.completeDeparture(1);

    expect(apiClient).toHaveBeenCalledWith("/api/guide/departures/1/complete", {
      method: "PATCH",
    });
    expect(result.status).toBe("COMPLETED");
  });
});
