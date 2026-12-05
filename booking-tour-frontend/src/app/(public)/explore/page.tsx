import React from "react";
import Link from "next/link";
import { Home, ChevronRight } from "lucide-react";
import { exploreService } from "@/features/explore/services/exploreService";
import ExploreHeroBanner from "./components/ExploreHeroBanner";
import ExploreThemeGrid from "./components/ExploreThemeGrid";
import ExploreRegionSection from "./components/ExploreRegionSection";

export const metadata = {
  title: "Khám Phá Điểm Đến & Chủ Đề Du Lịch | BookingTour",
  description: "Khám phá các tọa độ du lịch tuyệt mỹ tại Việt Nam qua 3 miền Bắc, Trung, Nam cùng các chủ đề du lịch đặc sắc.",
};

export default async function ExplorePage() {
  const themes = await exploreService.getThemes();
  const regions = exploreService.getRegions();

  return (
    <main className="min-h-screen bg-slate-50/50 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium mb-6">
          <Link
            href="/"
            className="flex items-center gap-1 hover:text-teal-700 transition-colors"
          >
            <Home size={14} />
            <span>Trang chủ</span>
          </Link>
          <ChevronRight size={13} className="text-slate-400" />
          <span className="text-slate-800 font-semibold">Khám phá điểm đến</span>
        </nav>

        {/* Hero Banner */}
        <ExploreHeroBanner />

        {/* Popular Themes Section */}
        <ExploreThemeGrid themes={themes} />

        {/* Region Sections (North, Central, South) */}
        <div className="space-y-4">
          {regions.map((region) => (
            <ExploreRegionSection key={region.id} region={region} />
          ))}
        </div>
      </div>
    </main>
  );
}
