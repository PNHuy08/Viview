export interface Category {
  id: number;
  name: string;
  isActive?: boolean;
}

export interface CreateCategoryPayload {
  name: string;
  isActive?: boolean;
}

export interface UpdateCategoryPayload {
  name: string;
  isActive?: boolean;
}

export interface CreateDeparturePayload {
  tourGuideId?: number;
  capacity: number;
  startAt: string;
  endAt: string;
  status?: string;
}

export interface TourImageItem {
  id: number;
  imageUrl: string;
  isCover?: boolean;
  displayOrder?: number;
}

export interface Season {
  id: number;
  name: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  rangeText?: string;
}

/** Region code as the backend sends it (PlaceRegion enum). */
export type TourPlaceRegionCode = "NORTH" | "CENTRAL" | "SOUTH";

/** Main place of a tour (backend `TourPlaceResponse`). */
export interface TourPlace {
  id: number;
  name: string;
  province?: string | null;
  region?: TourPlaceRegionCode | null;
  isActive?: boolean;
}

export interface TourCard {
  id: number;
  tourCode: string;
  title: string;
  description?: string;
  price: number;
  durationDays: number;
  status: string;
  category: Category;
  season?: Season;
  imageUrl?: string;
  /** Main place of the tour; `destination` and `region` are derived from it. */
  place?: TourPlace | null;
  destination?: string;
  region?: string;
  rating?: number;
  reviewsCount?: number;
  tagBadge?: string;
  departureDateText?: string;
  upcomingDeparturesCount?: number;
}

export interface Tour extends TourCard {
  images: TourImageItem[];
  itinerary: Array<{
    displayOrder: number;
    id: number;
    name: string;
    description?: string;
  }>;
  departures: Departure[];
}

/** Mirrors backend `TourGuideResponse` (GET /api/tours/guides). */
export interface TourGuide {
  id: number;
  fullName: string;
  phone?: string | null;
}

export interface Departure {
  id: number;
  tourGuideId?: number;
  capacity: number;
  startAt: string;
  endAt?: string;
  status: string;
}

export interface ItineraryItem {
  displayOrder: number;
  id: number;
  name: string;
  description?: string;
}

export interface TourSearchParams {
  keyword?: string;
  placeId?: string | number;
  departureDate?: string;
  categoryId?: string | number;
  seasonId?: string | number;
  minPrice?: string | number;
  maxPrice?: string | number;
  page?: number;
  size?: number;
}

export interface CreateTourPayload {
  tourCode: string;
  title: string;
  description?: string;
  price: number;
  /** Fixed number of days (1-7), chosen once when the tour is created. */
  durationDays: number;
  categoryId: number;
  placeId: number;
  /** Primary season; "Quanh Năm / Không giới hạn mùa" when nothing else is chosen. */
  seasonId: number;
  status?: "DRAFT" | "ACTIVE" | "INACTIVE";
  imageUrl?: string;
  images?: string[] | TourImageItem[];
  coverImageIndex?: number;
  generatedDepartures?: Array<{ startAt: string; endAt: string }>;
}

export interface UpdateTourPayload {
  tourCode?: string;
  title: string;
  description?: string;
  price: number;
  /** Locked after creation: the tour form never sends it and the backend rejects a different value. */
  durationDays?: number;
  categoryId: number;
  placeId: number;
  seasonId: number;
  status?: "DRAFT" | "ACTIVE" | "INACTIVE";
  imageUrl?: string;
  images?: string[] | TourImageItem[];
  coverImageIndex?: number;
}

export type TourStatusValue = "DRAFT" | "ACTIVE" | "INACTIVE";

export interface TourManagementItem {
  id: number;
  tourCode: string;
  title: string;
  description?: string;
  price: number;
  durationDays: number;
  status: "DRAFT" | "ACTIVE" | "INACTIVE";
  category: {
    id: number;
    name: string;
    isActive?: boolean;
  };
  place?: TourPlace | null;
  season?: Season;
}

