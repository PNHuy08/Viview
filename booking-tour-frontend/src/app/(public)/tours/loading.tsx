import React from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { TourGridSkeleton } from "@/components/ui/skeletons/TourCardSkeleton";

export default function ToursLoading() {
  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header Skeleton */}
      <div className="border-b border-slate-200 bg-white py-8">
        <div className="mx-auto max-w-[1400px] px-6">
          <div className="mb-4 flex items-center gap-2">
            <Skeleton className="h-4 w-20 rounded-md" />
            <Skeleton className="h-4 w-4 rounded-md" />
            <Skeleton className="h-4 w-32 rounded-md" />
          </div>
          <Skeleton className="mb-2 h-8 w-64 rounded-lg" />
          <Skeleton className="mb-6 h-4 w-96 rounded-md" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      </div>

      {/* Main Grid Skeleton */}
      <div className="mx-auto mt-8 max-w-[1400px] px-6">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[260px_1fr]">
          {/* Sidebar Skeleton */}
          <div className="hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:block">
            <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-3">
              <Skeleton className="h-5 w-32 rounded-md" />
              <Skeleton className="h-4 w-12 rounded-md" />
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24 rounded-md" />
                <Skeleton className="h-8 w-full rounded-md" />
                <Skeleton className="h-8 w-full rounded-md" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-24 rounded-md" />
                <Skeleton className="h-6 w-full rounded-md" />
              </div>
            </div>
          </div>

          {/* Tours Grid Area */}
          <div>
            <div className="mb-6 flex items-center justify-between">
              <Skeleton className="h-5 w-40 rounded-md" />
              <Skeleton className="h-9 w-44 rounded-lg" />
            </div>
            <TourGridSkeleton count={6} />
          </div>
        </div>
      </div>
    </div>
  );
}

