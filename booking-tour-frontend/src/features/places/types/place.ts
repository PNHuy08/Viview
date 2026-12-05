/** Region as the UI shows it. The backend stores NORTH / CENTRAL / SOUTH (see utils/placeRegion.ts). */
export type PlaceRegionLabel = "MIỀN BẮC" | "MIỀN TRUNG" | "MIỀN NAM";

export type PlaceRegionCode = "NORTH" | "CENTRAL" | "SOUTH";

export interface DestinationPlace {
  id: number;
  name: string;
  description: string;
  /** Can be missing on places added before province/region were stored. */
  province?: string;
  region?: PlaceRegionLabel;
  tourCount: number;
  status: "OPEN" | "HIDDEN";
  imageUrl?: string;
}

export interface PlaceInputPayload {
  name: string;
  description: string;
  province: string;
  region: PlaceRegionLabel;
  imageUrl?: string;
  status?: "OPEN" | "HIDDEN";
}

/** Shape of a place as returned by the backend (PlaceResponse). */
export interface PlaceApiResponse {
  id: number;
  name: string;
  description?: string | null;
  province?: string | null;
  region?: PlaceRegionCode | null;
  imageUrl?: string | null;
  isActive?: boolean;
  tourCount?: number;
}
