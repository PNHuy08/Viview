"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { TourCard } from "../types/tour";
import { ITEMS_PER_PAGE, type DurationFilter } from "./tour-listing/constants";
import { filterAndSortTours } from "./tour-listing/utils";
import { PaginationControls } from "./tour-listing/PaginationControls";
import { TourGrid } from "./tour-listing/TourGrid";
import { TourListingHeader } from "./tour-listing/TourListingHeader";
import { TourListingSidebar } from "./tour-listing/TourListingSidebar";
import { TourResultsHeader } from "./tour-listing/TourResultsHeader";

interface TourListingViewProps {
  initialTours: TourCard[];
}

export default function TourListingView({ initialTours }: TourListingViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [keyword, setKeyword] = useState(() => searchParams.get("keyword") ?? "");
  const [selectedRegion, setSelectedRegion] = useState(
    () => searchParams.get("region") ?? "Tất cả vùng miền"
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(() => {
    const raw = searchParams.get("categoryId");
    return raw ? Number(raw) : null;
  });
  const [selectedSeasonId, setSelectedSeasonId] = useState<number | null>(() => {
    const raw = searchParams.get("seasonId");
    return raw ? Number(raw) : null;
  });
  const [maxPrice, setMaxPrice] = useState<number>(() => {
    const raw = searchParams.get("maxPrice");
    return raw ? Number(raw) : 10000000;
  });
  const [durationFilters, setDurationFilters] = useState<DurationFilter[]>(() => {
    const raw = searchParams.get("durations");
    return raw ? (raw.split(",") as DurationFilter[]) : [];
  });
  const [ratingFilter, setRatingFilter] = useState<number>(() => {
    const raw = searchParams.get("minRating");
    return raw ? Number(raw) : 0;
  });
  const [sortBy, setSortBy] = useState("popular");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const queryKeyword = searchParams.get("keyword");
    if (queryKeyword !== null) {
      setKeyword(queryKeyword);
    }

    const queryCategoryId = searchParams.get("categoryId");
    if (queryCategoryId !== null) {
      setSelectedCategoryId(Number(queryCategoryId));
    } else {
      setSelectedCategoryId(null);
    }

    const querySeasonId = searchParams.get("seasonId");
    if (querySeasonId !== null) {
      setSelectedSeasonId(Number(querySeasonId));
    }
  }, [searchParams]);

  const filteredTours = useMemo(
    () =>
      filterAndSortTours(initialTours, {
        keyword,
        selectedRegion,
        selectedCategoryId,
        selectedSeasonId,
        maxPrice,
        durationFilters,
        ratingFilter,
        sortBy,
      }),
    [durationFilters, initialTours, keyword, maxPrice, ratingFilter, selectedCategoryId, selectedRegion, selectedSeasonId, sortBy]
  );

  const totalPages = Math.max(1, Math.ceil(filteredTours.length / ITEMS_PER_PAGE));
  const paginatedTours = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredTours.slice(start, start + ITEMS_PER_PAGE);
  }, [currentPage, filteredTours]);

  const resetToFirstPage = () => setCurrentPage(1);

  const handleKeywordChange = (value: string) => {
    setKeyword(value);
    resetToFirstPage();
  };

  const handleRegionChange = (region: string) => {
    setSelectedRegion(region);
    resetToFirstPage();
  };

  const handleCategoryChange = (categoryId: number | null) => {
    setSelectedCategoryId(categoryId);
    resetToFirstPage();
  };

  const handleSeasonChange = (seasonId: number | null) => {
    setSelectedSeasonId(seasonId);
    resetToFirstPage();
  };

  const handleMaxPriceChange = (price: number) => {
    setMaxPrice(price);
    resetToFirstPage();
  };

  const handleDurationToggle = (duration: DurationFilter) => {
    setDurationFilters((prev) =>
      prev.includes(duration) ? prev.filter((item) => item !== duration) : [...prev, duration]
    );
    resetToFirstPage();
  };

  const handleRatingFilterChange = (rating: number) => {
    setRatingFilter(rating);
    resetToFirstPage();
  };

  const handleReset = () => {
    setKeyword("");
    setSelectedRegion("Tất cả vùng miền");
    setSelectedCategoryId(null);
    setSelectedSeasonId(null);
    setMaxPrice(10000000);
    setDurationFilters([]);
    setRatingFilter(0);
    setSortBy("popular");
    setCurrentPage(1);
    router.push("/tours");
  };

  return (
    <div style={{ backgroundColor: "#f8fafc", minHeight: "100vh", paddingBottom: "80px" }}>
      <TourListingHeader
        keyword={keyword}
        selectedRegion={selectedRegion}
        selectedSeasonId={selectedSeasonId}
        onKeywordChange={handleKeywordChange}
        onRegionChange={handleRegionChange}
        onSeasonChange={handleSeasonChange}
      />

      <div style={{ maxWidth: "1400px", margin: "32px auto 0", padding: "0 24px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: "28px", alignItems: "start" }}>
          <TourListingSidebar
            selectedCategoryId={selectedCategoryId}
            selectedSeasonId={selectedSeasonId}
            maxPrice={maxPrice}
            durationFilters={durationFilters}
            ratingFilter={ratingFilter}
            onReset={handleReset}
            onCategoryChange={handleCategoryChange}
            onSeasonChange={handleSeasonChange}
            onMaxPriceChange={handleMaxPriceChange}
            onDurationToggle={handleDurationToggle}
            onRatingFilterChange={handleRatingFilterChange}
          />

          <div>
            <TourResultsHeader
              total={filteredTours.length}
              sortBy={sortBy}
              onSortChange={setSortBy}
              selectedCategoryId={selectedCategoryId}
              onClearCategory={() => handleCategoryChange(null)}
            />
            <TourGrid tours={paginatedTours} onReset={handleReset} />
            <PaginationControls currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
          </div>
        </div>
      </div>
    </div>
  );
}
