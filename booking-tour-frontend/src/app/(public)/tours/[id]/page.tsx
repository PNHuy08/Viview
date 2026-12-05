import { notFound } from "next/navigation";
import TourDetailView from "@/features/tours/components/TourDetailView";
import { getDepartures, getTour, getRelatedTours } from "@/features/tours/services/tourService";
import { ApiError } from "@/types/api";

export default async function TourDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tourId = Number(id);
  if (!Number.isInteger(tourId) || tourId <= 0) notFound();

  try {
    const tour = await getTour(tourId);
    const [departures, relatedTours] = await Promise.all([
      getDepartures(tourId),
      getRelatedTours(tour.category?.id, tourId),
    ]);

    return <TourDetailView tour={tour} departures={departures} relatedTours={relatedTours} />;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}
