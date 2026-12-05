import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ExploreRegion } from "@/features/explore/types/explore";

interface ExploreRegionSectionProps {
  region: ExploreRegion;
}

export default function ExploreRegionSection({ region }: ExploreRegionSectionProps) {
  return (
    <section className="mb-14">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {region.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {region.description}
          </p>
        </div>

        <Link
          href={region.allToursHref}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-teal-700/40 text-teal-700 hover:text-white hover:bg-teal-700 text-xs font-bold transition-all self-start sm:self-auto shadow-xs"
        >
          <span>Xem tất cả tour {region.title.replace("Du Lịch ", "")}</span>
          <ArrowRight size={13} />
        </Link>
      </div>

      {/* Destination Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {region.destinations.map((dest) => (
          <Link
            key={dest.id}
            href={dest.href}
            className="group relative h-64 sm:h-72 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-end p-5"
          >
            {/* Background Image */}
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
              style={{ backgroundImage: `url('${dest.imageUrl}')` }}
            />

            {/* Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

            {/* Text Content */}
            <div className="relative z-10 text-white">
              <h3 className="text-base sm:text-lg font-bold tracking-tight text-white mb-1 group-hover:text-teal-200 transition-colors">
                {dest.name}
              </h3>
              <p className="text-xs text-slate-200/90 font-normal opacity-90">
                {dest.subTitle}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
