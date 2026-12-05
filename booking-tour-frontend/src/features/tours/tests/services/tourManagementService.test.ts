import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient, publicApiClient } from "@/lib/api/client";
import { ApiError } from "@/types/api";
import { tourManagementService } from "../../services/tourManagementService";

vi.mock("@/lib/api/client", () => ({ apiClient: vi.fn(), publicApiClient: vi.fn() }));

describe("tourManagementService departures", () => {
  beforeEach(() => vi.clearAllMocks());

  it("loads the real tour guides from GET /api/tours/guides", async () => {
    const guides = [{ id: 4, fullName: "Phạm Minh Tuấn", phone: "0934567890" }];
    vi.mocked(apiClient).mockResolvedValue(guides);

    await expect(tourManagementService.getTourGuides()).resolves.toEqual(guides);
    expect(apiClient).toHaveBeenCalledWith("/api/tours/guides");
  });

  it("sends the selected tourGuideId when creating a departure", async () => {
    const payload = {
      tourGuideId: 4,
      capacity: 12,
      startAt: "2027-04-06T00:00:00.000Z",
      endAt: "2027-04-08T00:00:00.000Z",
      status: "OPEN",
    };
    vi.mocked(apiClient).mockResolvedValue({ id: 1, ...payload });

    await tourManagementService.createDeparture(7, payload);

    expect(apiClient).toHaveBeenCalledWith("/api/tours/7/departures", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  });
});

describe("tourManagementService categories", () => {
  beforeEach(() => vi.clearAllMocks());

  it("soft-deletes a category with DELETE /api/categories/{id}", async () => {
    vi.mocked(apiClient).mockResolvedValue(undefined);

    await tourManagementService.deleteCategory(3);

    expect(apiClient).toHaveBeenCalledWith("/api/categories/3", { method: "DELETE" });
  });

  it("permanently deletes a hidden category with DELETE /api/categories/{id}/permanent", async () => {
    vi.mocked(apiClient).mockResolvedValue(undefined);

    await tourManagementService.deleteCategoryPermanently(5);

    expect(apiClient).toHaveBeenCalledWith("/api/categories/5/permanent", { method: "DELETE" });
  });

  it("rethrows the CATEGORY_IN_USE conflict when a tour still uses the category", async () => {
    const conflict = new ApiError(
      "Cannot delete this category because it is associated with one or more tours",
      409,
      "CATEGORY_IN_USE",
    );
    vi.mocked(apiClient).mockRejectedValue(conflict);

    await expect(tourManagementService.deleteCategoryPermanently(5)).rejects.toBe(conflict);
  });

  it("returns active and hidden categories from GET /api/categories/manager", async () => {
    const categories = [
      { id: 1, name: "Biển đảo", isActive: true },
      { id: 2, name: "Ẩm thực", isActive: false },
    ];
    vi.mocked(apiClient).mockResolvedValue(categories);

    await expect(tourManagementService.getCategoriesForManager()).resolves.toEqual(categories);
    expect(apiClient).toHaveBeenCalledWith("/api/categories/manager");
  });

  it("keeps an empty manager list empty instead of showing fake categories", async () => {
    vi.mocked(apiClient).mockResolvedValue([]);

    await expect(tourManagementService.getCategoriesForManager()).resolves.toEqual([]);
  });

  it("rethrows API errors from the manager category list", async () => {
    vi.mocked(apiClient).mockRejectedValue(new Error("Network error"));

    await expect(tourManagementService.getCategoriesForManager()).rejects.toThrow("Network error");
  });
});

describe("tourManagementService tours", () => {
  beforeEach(() => vi.clearAllMocks());

  const basePayload = {
    tourCode: "TOUR-QN-001",
    title: "Quy Nhơn 3N2Đ",
    description: "Mô tả",
    price: 3200000,
    durationDays: 3,
    categoryId: 2,
    placeId: 7,
    seasonId: 5,
  };
  // Edit never sends the duration: it is locked after the tour is created.
  const { durationDays: _locked, ...updatePayload } = basePayload;

  it("sends placeId and no location/region when creating a tour", async () => {
    vi.mocked(apiClient).mockResolvedValue({ id: 9, ...basePayload });

    await tourManagementService.createTour(basePayload);

    expect(apiClient).toHaveBeenCalledWith("/api/tours", {
      method: "POST",
      body: JSON.stringify(basePayload),
    });
    const body = JSON.parse((vi.mocked(apiClient).mock.calls[0][1] as RequestInit).body as string);
    expect(body.placeId).toBe(7);
    expect(body.seasonId).toBe(5);
    expect(body.durationDays).toBe(3);
    expect(body).not.toHaveProperty("generatedDepartures");
    expect(body).not.toHaveProperty("location");
    expect(body).not.toHaveProperty("region");
  });

  it("sends placeId when updating a tour", async () => {
    vi.mocked(apiClient).mockResolvedValue({ id: 9, ...basePayload });

    await tourManagementService.updateTour(9, updatePayload);

    expect(apiClient).toHaveBeenCalledWith("/api/tours/9", {
      method: "PUT",
      body: JSON.stringify(updatePayload),
    });
    const body = JSON.parse((vi.mocked(apiClient).mock.calls[0][1] as RequestInit).body as string);
    expect(body).not.toHaveProperty("durationDays");
  });

  it("changes only the status with PATCH /api/tours/{id}/status", async () => {
    vi.mocked(apiClient).mockResolvedValue({ id: 9, status: "ACTIVE" });

    await tourManagementService.updateTourStatus(9, "ACTIVE");

    expect(apiClient).toHaveBeenCalledWith("/api/tours/9/status", {
      method: "PATCH",
      body: JSON.stringify({ status: "ACTIVE" }),
    });
  });

  it("soft-deletes a tour with DELETE /api/tours/{id}", async () => {
    vi.mocked(apiClient).mockResolvedValue(undefined);

    await tourManagementService.deleteTour(9);

    expect(apiClient).toHaveBeenCalledWith("/api/tours/9", { method: "DELETE" });
  });

  it("permanently deletes a tour with DELETE /api/tours/{id}/permanent", async () => {
    vi.mocked(apiClient).mockResolvedValue(undefined);

    await tourManagementService.deleteTourPermanently(9);

    expect(apiClient).toHaveBeenCalledWith("/api/tours/9/permanent", { method: "DELETE" });
  });

  it("rethrows the TOUR_HAS_DEPARTURES conflict on permanent delete", async () => {
    const conflict = new ApiError("Tour has departures", 409, "TOUR_HAS_DEPARTURES");
    vi.mocked(apiClient).mockRejectedValue(conflict);

    await expect(tourManagementService.deleteTourPermanently(9)).rejects.toBe(conflict);
  });

  it("derives destination and region from the tour's main place", async () => {
    vi.mocked(apiClient).mockResolvedValue({
      content: [
        {
          id: 1,
          title: "Có địa điểm",
          place: { id: 7, name: "Kỳ Co", province: "Bình Định", region: "CENTRAL", isActive: true },
        },
        { id: 2, title: "Chưa gán địa điểm", place: null },
      ],
    });

    const tours = await tourManagementService.getTours();

    expect(tours[0].destination).toBe("Bình Định");
    expect(tours[0].region).toBe("Miền Trung");
    expect(tours[1].destination).toBeUndefined();
    expect(tours[1].region).toBeUndefined();
  });

  it("loads the seasons from GET /api/seasons, including the year-round one", async () => {
    const seasons = [
      { id: 2, name: "Mùa Hè - Biển Xanh Vẫy Gọi", startMonth: 4, startDay: 1, endMonth: 7, endDay: 31 },
      { id: 5, name: "Quanh Năm / Không giới hạn mùa", startMonth: 1, startDay: 1, endMonth: 12, endDay: 31 },
    ];
    vi.mocked(publicApiClient).mockResolvedValue(seasons);

    await expect(tourManagementService.getSeasons()).resolves.toEqual(seasons);
    expect(publicApiClient).toHaveBeenCalledWith("/api/seasons");
  });

  it("rethrows season errors instead of returning fake seasons", async () => {
    vi.mocked(publicApiClient).mockRejectedValue(new Error("Network error"));

    await expect(tourManagementService.getSeasons()).rejects.toThrow("Network error");
  });

  it("rethrows manager list errors instead of falling back to the public list", async () => {
    vi.mocked(apiClient).mockRejectedValue(new Error("Network error"));

    await expect(tourManagementService.getTours()).rejects.toThrow("Network error");
    expect(publicApiClient).not.toHaveBeenCalled();
  });
});

