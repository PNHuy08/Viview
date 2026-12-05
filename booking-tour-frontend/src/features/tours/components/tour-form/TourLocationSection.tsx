"use client";

import React, { useMemo } from "react";
import type { DestinationPlace } from "@/features/places/types/place";
import { ChevronDown, MapPin } from "lucide-react";

interface TourLocationSectionProps {
  /** Active and hidden places (manager list). Only active ones are offered as new choices. */
  places: DestinationPlace[];
  selectedPlaceId: string;
  /** Place the tour already has (edit mode). Stays selectable even when hidden. */
  currentPlaceId?: string;
  placesError?: string | null;
  onSelectPlace: (placeIdStr: string) => void;
}

const REGION_TEXT: Record<string, string> = {
  "MIỀN BẮC": "Miền Bắc",
  "MIỀN TRUNG": "Miền Trung",
  "MIỀN NAM": "Miền Nam",
};

export function placeOptionLabel(place: DestinationPlace) {
  const details = [place.province, place.region ? REGION_TEXT[place.region] : undefined]
    .filter(Boolean)
    .join(" · ");
  const hidden = place.status === "HIDDEN" ? " (Đang ẩn)" : "";
  return `📍 ${place.name}${details ? ` — ${details}` : ""}${hidden}`;
}

export default function TourLocationSection({
  places,
  selectedPlaceId,
  currentPlaceId = "",
  placesError,
  onSelectPlace,
}: TourLocationSectionProps) {
  const options = useMemo(
    () => places.filter((p) => p.status === "OPEN" || String(p.id) === currentPlaceId),
    [places, currentPlaceId]
  );

  const selectedPlace = useMemo(
    () => places.find((p) => String(p.id) === selectedPlaceId),
    [places, selectedPlaceId]
  );

  return (
    <div>
      <label className="block text-xs font-bold text-slate-700 mb-1">
        Địa Điểm / Tỉnh Thành <span className="text-rose-500">*</span>
      </label>

      <div className="relative">
        <select
          required
          className="w-full appearance-none rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 bg-white cursor-pointer transition font-medium pr-8"
          value={selectedPlaceId}
          onChange={(e) => onSelectPlace(e.target.value)}
        >
          <option value="" disabled>
            -- Chọn địa điểm --
          </option>
          {options.map((p) => (
            <option key={p.id} value={p.id}>
              {placeOptionLabel(p)}
            </option>
          ))}
        </select>
        <ChevronDown
          size={15}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />
      </div>

      {placesError && (
        <p className="mt-1 text-[11px] font-semibold text-rose-600">{placesError}</p>
      )}

      {selectedPlace && (
        <div className="mt-1 text-[11px] text-teal-700 font-medium flex items-center gap-1">
          <MapPin size={12} className="text-teal-600 shrink-0" />
          <span>
            Liên kết với: <b>{selectedPlace.name}</b>
            {selectedPlace.province ? ` (${selectedPlace.province})` : ""}
          </span>
        </div>
      )}

      {selectedPlace?.status === "HIDDEN" && (
        <p className="mt-1 text-[11px] text-amber-700">
          Địa điểm này đang ẩn — chỉ có thể giữ nguyên hoặc đổi sang địa điểm đang hiển thị.
        </p>
      )}
    </div>
  );
}
