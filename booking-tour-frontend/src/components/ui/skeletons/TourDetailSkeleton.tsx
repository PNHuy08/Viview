import React from "react";
import { Skeleton } from "../Skeleton";

export function TourDetailSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Top Banner / Breadcrumb Skeleton */}
      <div className="border-b border-slate-200 bg-white py-6">
        <div className="mx-auto max-w-[1240px] px-6">
          <div className="mb-4 flex items-center gap-2">
            <Skeleton className="h-4 w-20 rounded-md" />
            <Skeleton className="h-4 w-4 rounded-md" />
            <Skeleton className="h-4 w-32 rounded-md" />
          </div>
          <Skeleton className="mb-3 h-8 w-2/3 rounded-lg" />
          <div className="flex flex-wrap items-center gap-4">
            <Skeleton className="h-5 w-28 rounded-md" />
            <Skeleton className="h-5 w-24 rounded-md" />
            <Skeleton className="h-5 w-36 rounded-md" />
          </div>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-[1240px] px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Content Area (Left 2 cols) */}
          <div className="space-y-8 lg:col-span-2">
            {/* Gallery Skeleton */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4">
              <Skeleton className="h-[360px] w-full rounded-xl" />
              <div className="mt-3 grid grid-cols-4 gap-3">
                <Skeleton className="h-20 rounded-lg" />
                <Skeleton className="h-20 rounded-lg" />
                <Skeleton className="h-20 rounded-lg" />
                <Skeleton className="h-20 rounded-lg" />
              </div>
            </div>

            {/* Overview / Itinerary Skeleton */}
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
              <Skeleton className="h-6 w-40 rounded-md" />
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-4/5 rounded-md" />
            </div>

            {/* Departures Section Skeleton */}
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
              <Skeleton className="h-6 w-48 rounded-md" />
              <div className="space-y-3">
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-16 w-full rounded-xl" />
              </div>
            </div>
          </div>

          {/* Right Sidebar Booking Panel Skeleton */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-baseline justify-between">
                <Skeleton className="h-4 w-16 rounded-md" />
                <Skeleton className="h-7 w-32 rounded-md" />
              </div>
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <div className="space-y-2 pt-2">
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-full rounded-md" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TourDetailSkeleton;
