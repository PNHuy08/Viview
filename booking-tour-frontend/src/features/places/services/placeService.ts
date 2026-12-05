import { apiClient, publicApiClient } from "@/lib/api/client";
import type { DestinationPlace, PlaceApiResponse, PlaceInputPayload } from "../types/place";
import { regionCodeToLabel, regionLabelToCode } from "../utils/placeRegion";

function toDestinationPlace(raw: PlaceApiResponse): DestinationPlace {
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description ?? "",
    province: raw.province ?? undefined,
    region: regionCodeToLabel(raw.region),
    imageUrl: raw.imageUrl ?? undefined,
    tourCount: raw.tourCount ?? 0,
    status: raw.isActive === false ? "HIDDEN" : "OPEN",
  };
}

function toRequestBody(payload: PlaceInputPayload) {
  return JSON.stringify({
    name: payload.name,
    description: payload.description,
    province: payload.province,
    region: regionLabelToCode(payload.region),
    imageUrl: payload.imageUrl ?? "",
    isActive: payload.status ? payload.status === "OPEN" : undefined,
  });
}

export const placeService = {
  /** Active places, for the public tour form. Returns an empty list when the API fails. */
  async getPlaces(): Promise<DestinationPlace[]> {
    try {
      const places = await publicApiClient<PlaceApiResponse[]>("/api/places");
      return Array.isArray(places) ? places.map(toDestinationPlace) : [];
    } catch {
      return [];
    }
  },

  /** Active and hidden places, for the manager. Errors are thrown; an empty list stays empty. */
  async getPlacesForManager(): Promise<DestinationPlace[]> {
    const places = await apiClient<PlaceApiResponse[]>("/api/places/manager");
    return Array.isArray(places) ? places.map(toDestinationPlace) : [];
  },

  async createPlace(payload: PlaceInputPayload): Promise<DestinationPlace> {
    const created = await apiClient<PlaceApiResponse>("/api/places", {
      method: "POST",
      body: toRequestBody(payload),
    });
    return toDestinationPlace(created);
  },

  async updatePlace(id: number, payload: PlaceInputPayload): Promise<DestinationPlace> {
    const updated = await apiClient<PlaceApiResponse>(`/api/places/${id}`, {
      method: "PUT",
      body: toRequestBody(payload),
    });
    return toDestinationPlace(updated);
  },

  /** Hide / show a place. */
  async toggleStatus(id: number): Promise<DestinationPlace> {
    const toggled = await apiClient<PlaceApiResponse>(`/api/places/${id}/toggle-status`, {
      method: "PATCH",
    });
    return toDestinationPlace(toggled);
  },

  /** Soft delete: the place is hidden ("Đang Ẩn"), not removed. */
  async deletePlace(id: number): Promise<void> {
    return apiClient<void>(`/api/places/${id}`, { method: "DELETE" });
  },

  /** Permanent delete of a hidden place. The backend rejects it (409 PLACE_IN_USE) while a tour uses the place. */
  async deletePlacePermanently(id: number): Promise<void> {
    return apiClient<void>(`/api/places/${id}/permanent`, { method: "DELETE" });
  },
};
