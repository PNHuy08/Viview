import type { TourPlace, TourPlaceRegionCode } from "../types/tour";

/** Labels used by the public region filter (see tour-listing/constants.ts). */
const REGION_LABELS: Record<TourPlaceRegionCode, string> = {
  NORTH: "Miền Bắc",
  CENTRAL: "Miền Trung",
  SOUTH: "Miền Nam",
};

export const NO_PLACE_LABEL = "Chưa gán địa điểm";

export function tourRegionLabel(code?: string | null): string | undefined {
  return code ? REGION_LABELS[code as TourPlaceRegionCode] : undefined;
}

/** Destination and region of a tour come from its main place; tours don't store their own. */
export function derivePlaceFields(place?: TourPlace | null) {
  return {
    destination: place ? place.province || place.name : undefined,
    region: tourRegionLabel(place?.region),
  };
}
