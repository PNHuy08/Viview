"use client";

import { placeService } from "@/features/places/services/placeService";
import { useManagerCount } from "./useManagerCount";

export const PLACES_CHANGED_EVENT = "places-changed";

/** Call after creating, updating, hiding or deleting a place so the manager sidebar refreshes its count. */
export function notifyPlacesChanged() {
  window.dispatchEvent(new Event(PLACES_CHANGED_EVENT));
}

const loadPlaceCount = async () => (await placeService.getPlacesForManager()).length;

/** Total number of places (active + hidden) for the manager sidebar. */
export function usePlaceCount() {
  return useManagerCount(loadPlaceCount, PLACES_CHANGED_EVENT);
}
