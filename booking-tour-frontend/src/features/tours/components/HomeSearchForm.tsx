"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Calendar, Tag, Search, SunMedium } from "lucide-react";
import { SelectDropdown } from "@/components/ui/SelectDropdown";

import DateInputVN from "@/components/shared/DateInputVN";

const SEASON_OPTIONS = [
  { value: "", label: "Tất cả mùa" },
  { value: "1", label: "🌸 Mùa Xuân (T1 - T3)" },
  { value: "2", label: "☀️ Mùa Hè (T4 - T7)" },
  { value: "3", label: "🍂 Mùa Thu (T8 - T10)" },
  { value: "4", label: "❄️ Mùa Đông (T11 - T12)" },
];

const PRICE_OPTIONS = [
  { value: "", label: "Tất cả mức giá" },
  { value: "2000000", label: "Dưới 2 triệu" },
  { value: "5000000", label: "Dưới 5 triệu" },
  { value: "10000000", label: "Dưới 10 triệu" },
];

export default function HomeSearchForm() {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [seasonId, setSeasonId] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (keyword.trim()) query.set("keyword", keyword.trim());
    if (seasonId) query.set("seasonId", seasonId);
    if (departureDate) query.set("departureDate", departureDate);
    if (maxPrice) query.set("maxPrice", maxPrice);
    router.push(`/tours${query.size ? `?${query.toString()}` : ""}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr_1fr_auto] gap-2 md:gap-0 items-center bg-white rounded-2xl p-2.5 md:p-3 shadow-2xl text-left border border-slate-100"
    >
      {/* Field 1: Địa điểm */}
      <div className="p-2 md:px-3 min-w-0">
        <label className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-teal-700 mb-0.5 truncate">
          <MapPin size={13} className="shrink-0 text-teal-700" />
          <span className="truncate">Bạn đang tìm trải nghiệm gì?</span>
        </label>
        <input
          type="text"
          maxLength={255}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Hạ Long, Đà Nẵng, Sa Pa..."
          className="w-full min-w-0 bg-transparent text-sm font-medium text-slate-800 placeholder-slate-400 outline-none truncate"
        />
      </div>

      {/* Field 2: Mùa du lịch */}
      <div className="p-2 md:px-3 min-w-0 border-t md:border-t-0 md:border-l border-slate-200 relative">
        <label className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-teal-700 mb-0.5 truncate">
          <SunMedium size={13} className="shrink-0 text-teal-700" />
          <span className="truncate">MÙA DU LỊCH</span>
        </label>
        <SelectDropdown
          options={SEASON_OPTIONS}
          value={seasonId}
          onChange={setSeasonId}
          placeholder="Tất cả mùa"
          className="w-full min-w-0"
          buttonClassName="border-0 p-0 shadow-none hover:border-0 focus:ring-0 text-sm font-medium w-full min-w-0"
        />
      </div>

      {/* Field 3: Thời gian */}
      <div className="p-2 md:px-3 min-w-0 border-t md:border-t-0 md:border-l border-slate-200 relative">
        <label className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-teal-700 mb-0.5 truncate">
          <Calendar size={13} className="shrink-0 text-teal-700" />
          <span className="truncate">NGÀY ĐI</span>
        </label>
        <DateInputVN
          value={departureDate}
          onChange={setDepartureDate}
          placeholder="Chọn ngày"
          className="w-full min-w-0"
          inputClassName="border-0 p-0 shadow-none hover:border-0 focus:ring-0 text-sm font-medium bg-transparent cursor-pointer w-full min-w-0"
        />
      </div>

      {/* Field 4: Mức giá */}
      <div className="p-2 md:px-3 min-w-0 border-t md:border-t-0 md:border-l border-slate-200 relative">
        <label className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-teal-700 mb-0.5 truncate">
          <Tag size={13} className="shrink-0 text-teal-700" />
          <span className="truncate">MỨC GIÁ</span>
        </label>
        <SelectDropdown
          options={PRICE_OPTIONS}
          value={maxPrice}
          onChange={setMaxPrice}
          placeholder="Tất cả mức giá"
          className="w-full min-w-0"
          buttonClassName="border-0 p-0 shadow-none hover:border-0 focus:ring-0 text-sm font-medium w-full min-w-0"
        />
      </div>

      {/* Nút Tìm kiếm */}
      <div className="p-1 md:pl-2 shrink-0">
        <button
          type="submit"
          className="w-full md:w-auto h-12 px-6 flex items-center justify-center gap-2 rounded-xl bg-teal-700 text-white font-bold text-sm shadow-md hover:bg-teal-800 transition cursor-pointer whitespace-nowrap shrink-0"
        >
          <Search size={18} className="shrink-0" />
          <span className="whitespace-nowrap">Tìm kiếm</span>
        </button>
      </div>
    </form>
  );
}

