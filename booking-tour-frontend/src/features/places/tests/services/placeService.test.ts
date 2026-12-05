import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient, publicApiClient } from "@/lib/api/client";
import { ApiError } from "@/types/api";
import { placeService } from "../../services/placeService";

vi.mock("@/lib/api/client", () => ({ apiClient: vi.fn(), publicApiClient: vi.fn() }));

const northPlace = {
  id: 1,
  name: "Quảng Ninh (Vịnh Hạ Long - Cô Tô)",
  description: "Kỳ quan thiên nhiên",
  province: "Quảng Ninh",
  region: "NORTH",
  imageUrl: "https://cdn.test/places/1/a.jpg",
  isActive: true,
  tourCount: 3,
};

const hiddenPlace = {
  id: 2,
  name: "Huế",
  description: null,
  province: null,
  region: null,
  imageUrl: null,
  isActive: false,
  tourCount: 0,
};

const payload = {
  name: "Đà Nẵng",
  description: "Thành phố biển",
  province: "Đà Nẵng",
  region: "MIỀN TRUNG" as const,
  imageUrl: "https://cdn.test/places/9.jpg",
  status: "HIDDEN" as const,
};

describe("placeService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("loads active and hidden places from GET /api/places/manager and maps the real fields", async () => {
    vi.mocked(apiClient).mockResolvedValue([northPlace, hiddenPlace]);

    const places = await placeService.getPlacesForManager();

    expect(apiClient).toHaveBeenCalledWith("/api/places/manager");
    expect(places[0]).toMatchObject({
      id: 1,
      province: "Quảng Ninh",
      region: "MIỀN BẮC",
      imageUrl: "https://cdn.test/places/1/a.jpg",
      tourCount: 3,
      status: "OPEN",
    });
    expect(places[1]).toMatchObject({
      id: 2,
      description: "",
      province: undefined,
      region: undefined,
      imageUrl: undefined,
      status: "HIDDEN",
    });
    expect(places[0]).not.toHaveProperty("highlights");
  });

  it("keeps an empty manager list empty and rethrows API errors (no mock places)", async () => {
    vi.mocked(apiClient).mockResolvedValueOnce([]);
    await expect(placeService.getPlacesForManager()).resolves.toEqual([]);

    vi.mocked(apiClient).mockRejectedValueOnce(new Error("Network error"));
    await expect(placeService.getPlacesForManager()).rejects.toThrow("Network error");
  });

  it("getPlaces() maps the public list and returns [] on error instead of mock places", async () => {
    vi.mocked(publicApiClient).mockResolvedValueOnce([northPlace]);
    await expect(placeService.getPlaces()).resolves.toHaveLength(1);
    expect(publicApiClient).toHaveBeenCalledWith("/api/places");

    vi.mocked(publicApiClient).mockRejectedValueOnce(new Error("down"));
    await expect(placeService.getPlaces()).resolves.toEqual([]);
  });

  it("creates a place sending province, region code, imageUrl and isActive but no highlights", async () => {
    vi.mocked(apiClient).mockResolvedValue({ ...northPlace, id: 9 });

    await placeService.createPlace(payload);

    expect(apiClient).toHaveBeenCalledWith("/api/places", {
      method: "POST",
      body: JSON.stringify({
        name: "Đà Nẵng",
        description: "Thành phố biển",
        province: "Đà Nẵng",
        region: "CENTRAL",
        imageUrl: "https://cdn.test/places/9.jpg",
        isActive: false,
      }),
    });
    const body = JSON.parse(vi.mocked(apiClient).mock.calls[0][1]!.body as string);
    expect(body).not.toHaveProperty("highlights");
  });

  it("rethrows a create error instead of adding a fake place", async () => {
    const conflict = new ApiError("Place with name 'Đà Nẵng' already exists", 409, "PLACE_EXISTS");
    vi.mocked(apiClient).mockRejectedValue(conflict);

    await expect(placeService.createPlace(payload)).rejects.toBe(conflict);
  });

  it("updates a place with PUT /api/places/{id} and rethrows errors", async () => {
    vi.mocked(apiClient).mockResolvedValueOnce(northPlace);
    await placeService.updatePlace(4, payload);
    expect(vi.mocked(apiClient).mock.calls[0][0]).toBe("/api/places/4");
    expect(vi.mocked(apiClient).mock.calls[0][1]).toMatchObject({ method: "PUT" });

    vi.mocked(apiClient).mockRejectedValueOnce(new Error("boom"));
    await expect(placeService.updatePlace(4, payload)).rejects.toThrow("boom");
  });

  it("hides / shows a place with PATCH /api/places/{id}/toggle-status", async () => {
    vi.mocked(apiClient).mockResolvedValue(hiddenPlace);

    const toggled = await placeService.toggleStatus(2);

    expect(apiClient).toHaveBeenCalledWith("/api/places/2/toggle-status", { method: "PATCH" });
    expect(toggled.status).toBe("HIDDEN");
  });

  it("soft-deletes with DELETE /api/places/{id}", async () => {
    vi.mocked(apiClient).mockResolvedValue(undefined);

    await placeService.deletePlace(3);

    expect(apiClient).toHaveBeenCalledWith("/api/places/3", { method: "DELETE" });
  });

  it("permanently deletes with DELETE /api/places/{id}/permanent", async () => {
    vi.mocked(apiClient).mockResolvedValue(undefined);

    await placeService.deletePlacePermanently(5);

    expect(apiClient).toHaveBeenCalledWith("/api/places/5/permanent", { method: "DELETE" });
  });

  it("rethrows the PLACE_IN_USE conflict when a tour still uses the place", async () => {
    const conflict = new ApiError(
      "Cannot delete this place because it is associated with one or more tours",
      409,
      "PLACE_IN_USE",
    );
    vi.mocked(apiClient).mockRejectedValue(conflict);

    await expect(placeService.deletePlacePermanently(5)).rejects.toBe(conflict);
  });
});
