import { beforeEach, describe, expect, it, vi } from "vitest";
import { serverGet } from "@/lib/api/server";
import { getTour, getDepartures, getTours, getRelatedTours } from "../../services/tourService";

vi.mock("@/lib/api/server", () => ({
  serverGet: vi.fn(),
}));

describe("tourService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("fetches tours filtered by categoryId", async () => {
    vi.mocked(serverGet).mockResolvedValue([
      { id: 3, tourCode: "TOUR-DN-001", title: "Đà Nẵng", price: 4590000, durationDays: 4, status: "ACTIVE", category: { id: 3, name: "Văn hóa" } },
    ]);

    const tours = await getTours({ categoryId: "3" });
    expect(serverGet).toHaveBeenCalledWith("/api/tours?categoryId=3");
    expect(tours.length).toBe(1);
    expect(tours[0].category.id).toBe(3);
  });

  it("filters fallback tours by categoryId when API throws", async () => {
    vi.mocked(serverGet).mockRejectedValue(new Error("Network error"));

    const tours = await getTours({ categoryId: "3" });
    expect(tours.length).toBeGreaterThan(0);
    expect(tours.every((t) => t.category.id === 3)).toBe(true);
  });

  it("fetches tour detail by id", async () => {
    vi.mocked(serverGet).mockResolvedValue({
      id: 2,
      tourCode: "TOUR-LC-001",
      title: "Chinh Phục Fansipan",
      price: 2190000,
      durationDays: 2,
      status: "ACTIVE",
      category: { id: 2, name: "Khám phá" },
      images: [{ id: 1, imageUrl: "https://example.com/fansipan.jpg" }],
      itinerary: [{ displayOrder: 1, id: 1, name: "Bản Cát Cát", description: "Tham quan bản" }],
      departures: [{ id: 101, capacity: 25, startAt: "2026-10-18T07:00:00Z", status: "OPEN" }],
    });

    const tour = await getTour(2);
    expect(serverGet).toHaveBeenCalledWith("/api/tours/2");
    expect(tour.id).toBe(2);
    expect(tour.tourCode).toBe("TOUR-LC-001");
    expect(tour.images.length).toBe(1);
  });

  it("fetches departures for a tour", async () => {
    vi.mocked(serverGet).mockResolvedValue([
      { id: 101, capacity: 25, startAt: "2026-10-18T07:00:00Z", status: "OPEN" },
      { id: 102, capacity: 30, startAt: "2026-11-05T07:00:00Z", status: "OPEN" },
    ]);

    const departures = await getDepartures(2);
    expect(serverGet).toHaveBeenCalledWith("/api/tours/2/departures");
    expect(departures.length).toBe(2);
    expect(departures[0].capacity).toBe(25);
  });

  it("fetches related tours excluding current tour", async () => {
    vi.mocked(serverGet).mockResolvedValue([
      { id: 1, tourCode: "TOUR-QN-001", title: "Hạ Long", price: 3490000, durationDays: 3, status: "ACTIVE", category: { id: 2, name: "Khám phá" } },
      { id: 2, tourCode: "TOUR-LC-001", title: "Sa Pa", price: 2190000, durationDays: 2, status: "ACTIVE", category: { id: 2, name: "Khám phá" } },
      { id: 6, tourCode: "TOUR-HG-001", title: "Hà Giang", price: 3200000, durationDays: 3, status: "ACTIVE", category: { id: 2, name: "Khám phá" } },
      { id: 5, tourCode: "TOUR-NB-001", title: "Ninh Bình", price: 950000, durationDays: 1, status: "ACTIVE", category: { id: 2, name: "Khám phá" } },
    ]);

    const related = await getRelatedTours(2, 2);
    expect(related.some((t) => t.id === 2)).toBe(false);
    expect(related.length).toBeLessThanOrEqual(3);
  });

  it("derives destination and region from the place, without guessing from the title", async () => {
    vi.mocked(serverGet).mockResolvedValue([
      {
        id: 1,
        tourCode: "T-1",
        title: "Hạ Long (tên gợi ý Miền Bắc)",
        price: 1,
        durationDays: 1,
        status: "ACTIVE",
        category: { id: 2, name: "Khám phá", isActive: true },
        place: { id: 3, name: "Vịnh Lan Hạ", province: "Bình Thuận", region: "CENTRAL", isActive: true },
      },
      { id: 2, tourCode: "T-2", title: "Sa Pa", price: 1, durationDays: 1, status: "ACTIVE", category: { id: 2, name: "Khám phá" } },
    ]);

    const tours = await getTours();

    expect(tours[0].place?.id).toBe(3);
    expect(tours[0].destination).toBe("Bình Thuận");
    expect(tours[0].region).toBe("Miền Trung");
    expect(tours[1].place).toBeNull();
    expect(tours[1].destination).toBeUndefined();
    expect(tours[1].region).toBeUndefined();
  });
});
