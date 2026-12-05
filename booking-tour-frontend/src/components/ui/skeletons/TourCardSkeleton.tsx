import React from "react";
import { Skeleton } from "../Skeleton";

export function TourCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      {/* Image Skeleton */}
      <div className="relative h-[175px] w-full">
        <Skeleton className="h-full w-full rounded-none" />
        <div className="absolute top-2.5 left-2.5">
          <Skeleton className="h-5 w-20 rounded-xl" />
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="flex flex-1 flex-col p-4">
        {/* Rating & Review count */}
        <div className="mb-2 flex items-center gap-2">
          <Skeleton className="h-4 w-12 rounded-md" />
          <Skeleton className="h-4 w-16 rounded-md" />
        </div>

        {/* Title */}
        <Skeleton className="mb-1.5 h-4 w-full rounded-md" />
        <Skeleton className="mb-3 h-4 w-3/4 rounded-md" />

        {/* Duration & Destination */}
        <div className="mb-3 flex items-center gap-3">
          <Skeleton className="h-3.5 w-16 rounded-md" />
          <Skeleton className="h-3.5 w-24 rounded-md" />
        </div>

        {/* Tags */}
        <div className="mb-4 flex flex-wrap gap-1.5">
          <Skeleton className="h-5 w-16 rounded-md" />
          <Skeleton className="h-5 w-20 rounded-md" />
        </div>

        {/* Price & Action */}
        <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-3">
          <div className="space-y-1">
            <Skeleton className="h-3 w-10 rounded-md" />
            <Skeleton className="h-5 w-24 rounded-md" />
          </div>
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function TourGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <TourCardSkeleton key={index} />
      ))}
    </div>
  );
}

export default TourCardSkeleton;
