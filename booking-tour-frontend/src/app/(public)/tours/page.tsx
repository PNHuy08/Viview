import React from "react";
import TourListingView from "@/features/tours/components/TourListingView";
import { getTours } from "@/features/tours/services/tourService";
import type { TourSearchParams } from "@/features/tours/types/tour";

export default async function ToursPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawParams = await searchParams;
  const params: TourSearchParams = {
    keyword: typeof rawParams.keyword === "string" ? rawParams.keyword : undefined,
    placeId: typeof rawParams.placeId === "string" ? rawParams.placeId : undefined,
    departureDate: typeof rawParams.departureDate === "string" ? rawParams.departureDate : undefined,
    categoryId: typeof rawParams.categoryId === "string" ? rawParams.categoryId : undefined,
    seasonId: typeof rawParams.seasonId === "string" ? rawParams.seasonId : undefined,
    minPrice: typeof rawParams.minPrice === "string" ? rawParams.minPrice : undefined,
    maxPrice: typeof rawParams.maxPrice === "string" ? rawParams.maxPrice : undefined,
  };

  const tours = await getTours(params);

  return <TourListingView initialTours={tours} />;
}
