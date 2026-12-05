"use client";

import React from "react";
import type { Category } from "../../types/tour";

interface TourBasicInfoSectionProps {
  title: string;
  price: number | string;
  description: string;
  /** Empty string = nothing chosen yet. */
  categoryId: number | "";
  /** Category the tour already has (edit mode). Stays selectable even when hidden. */
  currentCategoryId?: number;
  status: "DRAFT" | "ACTIVE" | "INACTIVE";
  categories: Category[];
  isEdit: boolean;
  /** Fixed number of days; "" = not chosen yet (create). Read-only when editing. */
  durationDays: number | "";
  onDurationDaysChange: (days: number | "") => void;
  onTitleChange: (val: string) => void;
  onPriceChange: (val: string) => void;
  onDescriptionChange: (val: string) => void;
  onCategoryIdChange: (id: number) => void;
  onStatusChange: (status: "DRAFT" | "ACTIVE" | "INACTIVE") => void;
}

/** 1-7 days (the backend accepts the same range on create). */
const DURATION_OPTIONS = [1, 2, 3, 4, 5, 6, 7];

function durationLabel(days: number) {
  return days === 1 ? "1 Ngày (Trong ngày)" : `${days} Ngày ${days - 1} Đêm`;
}

export default function TourBasicInfoSection({
  title,
  price,
  description,
  categoryId,
  currentCategoryId,
  status,
  categories,
  isEdit,
  durationDays,
  onDurationDaysChange,
  onTitleChange,
  onPriceChange,
  onDescriptionChange,
  onCategoryIdChange,
  onStatusChange,
}: TourBasicInfoSectionProps) {
  // New choices are active only; the tour's current category stays selectable even when hidden.
  const selectableCategories = categories.filter(
    (c) => c.isActive !== false || c.id === currentCategoryId
  );
  const selectedCategory = categories.find((c) => c.id === categoryId);
  const handleDurationSelect = (value: string) => onDurationDaysChange(value === "" ? "" : Number(value));

  return (
    <>
      {/* TÊN TOUR */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Tên Tour Du Lịch <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          required
          className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Ví dụ: Du Lịch Quy Nhơn - Kỳ Co Eo Gió 3N2Đ"
        />
      </div>

      {/* GIÁ TOUR CƠ BẢN */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Giá Tour Cơ Bản (VND / Khách) <span className="text-rose-500">*</span>
        </label>
        <input
          type="number"
          min="0"
          required
          className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 font-semibold focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition"
          value={price}
          onChange={(e) => onPriceChange(e.target.value)}
          placeholder="3200000"
        />
      </div>

      {/* SỐ NGÀY CỦA TOUR (cố định khi tạo tour, không đổi được sau đó) */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Số ngày của tour <span className="text-rose-500">*</span>
        </label>
        <select
          required
          disabled={isEdit}
          aria-label="Số ngày của tour"
          className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
          value={durationDays}
          onChange={(e) => handleDurationSelect(e.target.value)}
        >
          <option value="" disabled>
            -- Chọn số ngày --
          </option>
          {DURATION_OPTIONS.map((days) => (
            <option key={days} value={days}>
              {durationLabel(days)}
            </option>
          ))}
          {isEdit && typeof durationDays === "number" && !DURATION_OPTIONS.includes(durationDays) && (
            <option value={durationDays}>{durationLabel(durationDays)}</option>
          )}
        </select>
        <p className="mt-1 text-[11px] text-slate-500">
          {isEdit
            ? "🔒 Số ngày đã cố định khi tạo tour."
            : "Không thể thay đổi sau khi tạo tour. Muốn bán tour với số ngày khác, hãy tạo tour mới."}
        </p>
      </div>

      {/* MÔ TẢ TÓM TẮT */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Mô Tả Tóm Tắt <span className="text-rose-500">*</span>
        </label>
        <textarea
          rows={3}
          required
          className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition resize-y"
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Khám phá thiên đường biển đảo Kỳ Co, Eo Gió lộng gió và thưởng thức hải sản tươi ngon đặc sắc."
        />
      </div>

      {/* CATEGORY & STATUS (ADVANCED SELECTORS) */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">
            Danh mục Tour
          </label>
          <select
            className="w-full rounded-xl border border-slate-200 p-2 text-xs bg-white text-slate-700"
            required
            value={categoryId}
            onChange={(e) => onCategoryIdChange(Number(e.target.value))}
          >
            <option value="" disabled>
              -- Chọn danh mục --
            </option>
            {selectableCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.isActive === false ? " (Đang ẩn)" : ""}
              </option>
            ))}
          </select>
          {selectedCategory?.isActive === false && (
            <p className="mt-1 text-[11px] text-amber-700">
              Danh mục này đang ẩn — chỉ có thể giữ nguyên hoặc đổi sang danh mục đang hiển thị.
            </p>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">
            Trạng thái phát hành
          </label>
          <select
            className="w-full rounded-xl border border-slate-200 p-2 text-xs bg-white text-slate-700"
            value={status}
            onChange={(e) =>
              onStatusChange(e.target.value as "DRAFT" | "ACTIVE" | "INACTIVE")
            }
          >
            <option value="ACTIVE">Mở Bán (ACTIVE)</option>
            <option value="DRAFT">Bản Nháp (DRAFT)</option>
            <option value="INACTIVE">Tạm Dừng (INACTIVE)</option>
          </select>
        </div>
      </div>
    </>
  );
}
