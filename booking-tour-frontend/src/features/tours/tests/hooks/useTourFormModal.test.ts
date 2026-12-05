import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useTourFormModal } from "../../hooks/useTourFormModal";
import { tourManagementService } from "../../services/tourManagementService";
import { placeService } from "@/features/places/services/placeService";
import type { Category, Season } from "../../types/tour";

vi.mock("../../services/tourManagementService", () => ({
  tourManagementService: {
    getSeasons: vi.fn(),
    getDepartures: vi.fn(),
    getTourImages: vi.fn(),
    addTourImages: vi.fn(),
  },
}));
vi.mock("@/features/places/services/placeService", () => ({
  placeService: { getPlacesForManager: vi.fn() },
}));
vi.mock("@/features/media/services/mediaService", () => ({
  mediaService: { uploadTourImage: vi.fn() },
}));

const seasons: Season[] = [
  { id: 2, name: "Mùa Hè - Biển Xanh Vẫy Gọi", startMonth: 4, startDay: 1, endMonth: 7, endDay: 31 },
  { id: 5, name: "Quanh Năm / Không giới hạn mùa", startMonth: 1, startDay: 1, endMonth: 12, endDay: 31 },
];
const categories: Category[] = [{ id: 3, name: "Biển đảo", isActive: true }];

function setup() {
  const onSubmit = vi.fn().mockResolvedValue({ id: 99 });
  const rendered = renderHook(() =>
    useTourFormModal({ isOpen: true, onClose: vi.fn(), onSubmit, initialData: null, categories })
  );
  return { onSubmit, ...rendered };
}

async function fillForm(result: ReturnType<typeof setup>["result"]) {
  await waitFor(() => expect(result.current.seasons.length).toBe(2));
  await waitFor(() => expect(result.current.places.length).toBe(1));
  act(() => {
    result.current.setTitle("Quy Nhơn 3N2Đ");
    result.current.setDescription("Mô tả");
    result.current.setCategoryId(3);
    result.current.handleSelectPlaceFromList("7");
  });
}

const savedTour = {
  id: 9,
  tourCode: "T-9",
  title: "Tour 9",
  description: "Mô tả",
  price: 100,
  durationDays: 4,
  status: "ACTIVE",
  category: { id: 3, name: "Biển đảo", isActive: true },
  season: seasons[1],
  place: { id: 7, name: "Kỳ Co", province: "Bình Định", region: "MIỀN TRUNG" },
} as never;

describe("useTourFormModal (create)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(tourManagementService.getSeasons).mockResolvedValue(seasons);
    vi.mocked(tourManagementService.getDepartures).mockResolvedValue([]);
    vi.mocked(tourManagementService.getTourImages).mockResolvedValue([]);
    vi.mocked(placeService.getPlacesForManager).mockResolvedValue([
      { id: 7, name: "Kỳ Co", description: "", province: "Bình Định", region: "MIỀN TRUNG", tourCount: 0, status: "OPEN" },
    ]);
  });

  it("preselects the year-round season when the manager does not choose one", async () => {
    const { result } = setup();

    await waitFor(() => expect(result.current.seasonId).toBe(5));
    expect(result.current.selectedSeason?.id).toBe(5);
  });

  it("blocks creating a tour until a number of days is chosen", async () => {
    const { result, onSubmit } = setup();
    await fillForm(result);

    expect(result.current.tourDurationDays).toBe("");
    await act(async () => {
      await result.current.handleFormSubmit({ preventDefault: vi.fn() } as never);
    });

    expect(onSubmit).not.toHaveBeenCalled();
    expect(result.current.error).toBe("Vui lòng chọn số ngày của tour.");
  });

  it("sends seasonId and durationDays but no generatedDepartures", async () => {
    const { result, onSubmit } = setup();
    await fillForm(result);
    act(() => result.current.setTourDurationDays(3));

    await act(async () => {
      await result.current.handleFormSubmit({ preventDefault: vi.fn() } as never);
    });

    expect(onSubmit).toHaveBeenCalledTimes(1);
    const payload = onSubmit.mock.calls[0][0];
    expect(payload.seasonId).toBe(5);
    expect(payload.placeId).toBe(7);
    expect(payload.durationDays).toBe(3);
    expect(payload).not.toHaveProperty("generatedDepartures");
  });

  it("sends the season the manager picked", async () => {
    const { result, onSubmit } = setup();
    await fillForm(result);

    act(() => {
      result.current.setTourDurationDays(2);
      result.current.handleSeasonChange("2");
    });
    await act(async () => {
      await result.current.handleFormSubmit({ preventDefault: vi.fn() } as never);
    });

    expect(onSubmit.mock.calls[0][0].seasonId).toBe(2);
  });

  it("changing the season does not touch the schedule dates", async () => {
    const { result } = setup();
    await waitFor(() => expect(result.current.seasonId).toBe(5));
    const before = result.current.startDate;

    act(() => result.current.handleSeasonChange("2"));

    expect(result.current.startDate).toBe(before);
  });
});

describe("useTourFormModal (edit)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(tourManagementService.getSeasons).mockResolvedValue(seasons);
    vi.mocked(tourManagementService.getDepartures).mockResolvedValue([]);
    vi.mocked(tourManagementService.getTourImages).mockResolvedValue([]);
    vi.mocked(placeService.getPlacesForManager).mockResolvedValue([
      { id: 7, name: "Kỳ Co", description: "", province: "Bình Định", region: "MIỀN TRUNG", tourCount: 0, status: "OPEN" },
    ]);
  });

  it("shows the stored duration and never sends it", async () => {
    const onSubmit = vi.fn().mockResolvedValue({ id: 9 });
    const { result } = renderHook(() =>
      useTourFormModal({ isOpen: true, onClose: vi.fn(), onSubmit, initialData: savedTour, categories })
    );
    await waitFor(() => expect(result.current.places.length).toBe(1));

    expect(result.current.tourDurationDays).toBe(4);
    await act(async () => {
      await result.current.handleFormSubmit({ preventDefault: vi.fn() } as never);
    });

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).not.toHaveProperty("durationDays");
  });
});
