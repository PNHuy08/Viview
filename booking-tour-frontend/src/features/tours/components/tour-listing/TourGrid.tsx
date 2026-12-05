import type { TourCard } from "../../types/tour";
import { EmptyToursState } from "./EmptyToursState";
import { TourListingCard } from "./TourListingCard";

interface TourGridProps {
  tours: TourCard[];
  onReset: () => void;
}

export function TourGrid({ tours, onReset }: TourGridProps) {
  if (tours.length === 0) {
    return <EmptyToursState onReset={onReset} />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {tours.map((tour) => (
        <TourListingCard key={tour.id} tour={tour} />
      ))}
    </div>
  );
}
