import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api/client";
import { guideManagementService } from "../services/guideManagementService";
import type { ManagerGuide, ManagerTourDepartureOption } from "@/app/manager/guides/types/guideManager";

vi.mock("@/lib/api/client", () => ({ apiClient: vi.fn() }));

const mockGuides: ManagerGuide[] = [
  {
    id: 1,
    fullName: "Trần Quốc Hưng",
    email: "guide@example.com",
    phone: "0988776655",
    picture: null,
    active: true,
    averageRating: 4.95,
    totalDepartures: 12,
    activeDeparturesCount: 2,
    completedDeparturesCount: 10,
    currentStatus: "AVAILABLE",
    assignedTours: [],
  },
];

const mockDepartureOptions: ManagerTourDepartureOption[] = [
  {
    departureId: 100,
    departureCode: "DEP-1-100",
    tourId: 1,
    tourCode: "TOUR-001",
    tourTitle: "Vịnh Hạ Long 3N2Đ",
    startAt: "2026-10-15T08:00:00Z",
    endAt: "2026-10-18T17:00:00Z",
    status: "OPEN",
    currentGuideId: 1,
    currentGuideName: "Trần Quốc Hưng",
  },
];

describe("guideManagementService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("loads guides overview from GET /api/manager/guides", async () => {
    vi.mocked(apiClient).mockResolvedValue(mockGuides);

    const guides = await guideManagementService.getGuidesOverview();

    expect(apiClient).toHaveBeenCalledWith("/api/manager/guides");
    expect(guides).toEqual(mockGuides);
    expect(guides[0].fullName).toBe("Trần Quốc Hưng");
  });

  it("loads departure options from GET /api/manager/guides/departures-options", async () => {
    vi.mocked(apiClient).mockResolvedValue(mockDepartureOptions);

    const options = await guideManagementService.getDepartureOptions();

    expect(apiClient).toHaveBeenCalledWith("/api/manager/guides/departures-options");
    expect(options).toEqual(mockDepartureOptions);
  });

  it("assigns guide to departure using PUT /api/manager/guides/departures/{id}/assign", async () => {
    const updatedTour = {
      departureId: 100,
      departureCode: "DEP-1-100",
      tourId: 1,
      tourCode: "TOUR-001",
      tourTitle: "Vịnh Hạ Long 3N2Đ",
      durationDays: 3,
      startAt: "2026-10-15T08:00:00Z",
      endAt: "2026-10-18T17:00:00Z",
      capacity: 30,
      bookedSeats: 15,
      checkedInSeats: 10,
      totalBookings: 5,
      status: "OPEN" as const,
      assignmentStatus: "PENDING" as const,
    };

    vi.mocked(apiClient).mockResolvedValue(updatedTour);

    const result = await guideManagementService.assignGuide(100, 2);

    expect(apiClient).toHaveBeenCalledWith("/api/manager/guides/departures/100/assign", {
      method: "PUT",
      body: JSON.stringify({ tourGuideId: 2 }),
    });
    expect(result).toEqual(updatedTour);
  });
});
