"use client";

import { X } from "lucide-react";
import { CATEGORIES_LIST, SORT_OPTIONS } from "./constants";
import { SelectDropdown } from "@/components/ui/SelectDropdown";

interface TourResultsHeaderProps {
  total: number;
  sortBy: string;
  onSortChange: (sortBy: string) => void;
  selectedCategoryId?: number | null;
  onClearCategory?: () => void;
}

export function TourResultsHeader({
  total,
  sortBy,
  onSortChange,
  selectedCategoryId,
  onClearCategory,
}: TourResultsHeaderProps) {
  const activeCategory =
    selectedCategoryId && selectedCategoryId !== 0
      ? CATEGORIES_LIST.find((c) => c.id === selectedCategoryId)
      : null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div className="flex items-center gap-2.5 flex-wrap">
        <div className="text-base font-bold text-slate-800">
          Tìm thấy <span className="text-teal-700 font-extrabold">{total}</span> tour phù hợp
        </div>

        {activeCategory && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-full text-xs font-semibold text-emerald-800">
            <span>{activeCategory.icon}</span>
            <span>{activeCategory.label}</span>
            {onClearCategory && (
              <button
                type="button"
                onClick={onClearCategory}
                className="hover:text-emerald-950 cursor-pointer flex items-center p-0"
                title="Xóa bộ lọc danh mục"
              >
                <X size={13} />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <span className="whitespace-nowrap">Sắp xếp theo:</span>
        <div className="w-48">
          <SelectDropdown
            options={SORT_OPTIONS}
            value={sortBy}
            onChange={onSortChange}
            placeholder="Chọn cách sắp xếp"
          />
        </div>
      </div>
    </div>
  );
}

