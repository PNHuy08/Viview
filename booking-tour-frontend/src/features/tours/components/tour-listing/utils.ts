import type { TourCard } from "../../types/tour";
import type { DurationFilter } from "./constants";

interface TourFilterParams {
  keyword: string;
  selectedRegion: string;
  selectedSeasonId: number | null;
  selectedCategoryId?: number | null;
  maxPrice: number;
  durationFilters: DurationFilter[];
  ratingFilter: number;
  sortBy: string;
}

export function filterAndSortTours(tours: TourCard[], filters: TourFilterParams) {
  const {
    keyword,
    selectedRegion,
    selectedSeasonId,
    selectedCategoryId,
    maxPrice,
    durationFilters,
    ratingFilter,
    sortBy,
  } = filters;

  return tours
    .filter((tour) => {
      if (keyword.trim()) {
        const query = keyword.trim().toLowerCase();
        const matchTitle = tour.title.toLowerCase().includes(query);
        const matchDesc = tour.description?.toLowerCase().includes(query) ?? false;
        const matchDest = tour.destination?.toLowerCase().includes(query) ?? false;
        const matchCode = tour.tourCode.toLowerCase().includes(query);
        if (!matchTitle && !matchDesc && !matchDest && !matchCode) return false;
      }

      if (selectedRegion !== "Tất cả vùng miền" && tour.region !== selectedRegion) {
        return false;
      }

      if (selectedSeasonId !== null && selectedSeasonId !== 0 && tour.season?.id !== selectedSeasonId) {
        return false;
      }

      if (
        selectedCategoryId !== null &&
        selectedCategoryId !== undefined &&
        selectedCategoryId !== 0 &&
        tour.category?.id !== selectedCategoryId
      ) {
        return false;
      }

      if (tour.price > maxPrice) {
        return false;
      }

      if (durationFilters.length > 0) {
        const matchesDuration = durationFilters.some((duration) => {
          if (duration === "1day") return tour.durationDays === 1;
          if (duration === "2-3days") return tour.durationDays >= 2 && tour.durationDays <= 3;
          if (duration === "4plus") return tour.durationDays >= 4;
          return true;
        });

        if (!matchesDuration) return false;
      }

      if (ratingFilter > 0) {
        const rating = tour.rating ?? 4.8;
        if (rating < ratingFilter) return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === "priceAsc") return a.price - b.price;
      if (sortBy === "priceDesc") return b.price - a.price;
      if (sortBy === "rating") return (b.rating ?? 0) - (a.rating ?? 0);
      if (sortBy === "duration") return a.durationDays - b.durationDays;
      return (b.reviewsCount ?? 0) - (a.reviewsCount ?? 0);
    });
}

export function getBadgeStyle(tag?: string) {
  if (tag === "Tour bán chạy" || tag === "SĂN MÂY") {
    return { backgroundColor: "#f97316", color: "#ffffff" };
  }

  if (tag === "Đang mở bán" || tag === "BIỂN ĐẢO") {
    return { backgroundColor: "#0f766e", color: "#ffffff" };
  }

  return { backgroundColor: "#ef4444", color: "#ffffff" };
}

export function hasNoDepartures(tour: TourCard) {
  return (
    tour.upcomingDeparturesCount === 0 ||
    tour.departureDateText === "Chưa có chuyến đi" ||
    tour.departureDateText === "Chưa có lịch khởi hành"
  );
}

export function getSeasonBadgeText(seasonName: string) {
  if (seasonName.includes("Xuân")) return "🌸 Mùa Xuân";
  if (seasonName.includes("Hè")) return "☀️ Mùa Hè";
  if (seasonName.includes("Thu")) return "🍂 Mùa Thu";
  if (seasonName.includes("Đông")) return "❄️ Mùa Đông";
  if (seasonName.includes("Quanh Năm")) return "🌐 Quanh Năm";
  return `🗓️ ${seasonName}`;
}
