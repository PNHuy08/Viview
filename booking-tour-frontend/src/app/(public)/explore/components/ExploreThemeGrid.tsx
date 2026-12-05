import React from "react";
import Link from "next/link";
import {
  Umbrella,
  Mountain,
  Landmark,
  Utensils,
  Palmtree,
  Users,
  Ship,
  Compass,
} from "lucide-react";
import type { ExploreTheme } from "@/features/explore/types/explore";

interface ExploreThemeGridProps {
  themes: ExploreTheme[];
}

const getIcon = (iconName: string) => {
  switch (iconName) {
    case "Umbrella":
      return <Umbrella size={26} className="text-teal-700" />;
    case "Mountain":
      return <Mountain size={26} className="text-teal-700" />;
    case "Landmark":
      return <Landmark size={26} className="text-teal-700" />;
    case "Utensils":
      return <Utensils size={26} className="text-teal-700" />;
    case "Palmtree":
      return <Palmtree size={26} className="text-teal-700" />;
    case "Users":
      return <Users size={26} className="text-teal-700" />;
    case "Ship":
      return <Ship size={26} className="text-teal-700" />;
    case "Compass":
      return <Compass size={26} className="text-teal-700" />;
    default:
      return <Compass size={26} className="text-teal-700" />;
  }
};

export default function ExploreThemeGrid({ themes }: ExploreThemeGridProps) {
  return (
    <section className="mb-14">
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Chủ Đề Du Lịch Phổ Biến
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Lựa chọn chuyến đi theo phong cách và sở thích riêng của bạn
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
        {themes.map((theme) => (
          <Link
            key={theme.id}
            href={theme.href}
            className="group flex flex-col items-center justify-center text-center p-5 sm:p-6 bg-white rounded-2xl border border-slate-100 shadow-xs hover:shadow-md hover:border-teal-300 hover:-translate-y-1 transition-all duration-200 min-h-[140px]"
          >
            <div className="w-14 h-14 rounded-2xl bg-teal-50/80 group-hover:bg-teal-100/90 flex items-center justify-center mb-3 transition-colors">
              {getIcon(theme.iconName)}
            </div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors line-clamp-2">
              {theme.name}
            </h3>
            {theme.tourCount !== undefined && theme.tourCount > 0 ? (
              <span className="text-[11px] font-medium text-slate-400 mt-1">
                {theme.tourCount} Tour
              </span>
            ) : null}
          </Link>
        ))}
      </div>
    </section>
  );
}
