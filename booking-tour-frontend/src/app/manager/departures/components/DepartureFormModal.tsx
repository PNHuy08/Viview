"use client";

import React, { useEffect } from "react";
import {
  Calendar,
  X,
  AlertTriangle,
  ChevronDown,
  RotateCw,
  Save,
} from "lucide-react";
import DateInputVN from "@/components/shared/DateInputVN";
import { departureLengthError } from "@/features/tours/utils/departureRules";
import type { TourCard, TourGuide } from "@/features/tours/types/tour";
import type { DepartureRow } from "../types/departureManager";

interface DepartureFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingRow: DepartureRow | null;
  tours: TourCard[];
  guides: TourGuide[];
  formTourId: number;
  formCode: string;
  formPrice: string;
  formStartDate: string;
  formEndDate: string;
  formCapacity: number;
  formAvailableSeats: number;
  formTourGuideId: string;
  formStatus: string;
  formPickupNote: string;
  modalLoading: boolean;
  modalError: string | null;
  onTourChange: (tourId: number) => void;
  onCodeChange: (code: string) => void;
  onPriceChange: (price: string) => void;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onCapacityChange: (cap: number) => void;
  onAvailableSeatsChange: (seats: number) => void;
  onTourGuideChange: (guideId: string) => void;
  onStatusChange: (status: string) => void;
  onPickupNoteChange: (note: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function DepartureFormModal({
  isOpen,
  onClose,
  editingRow,
  tours,
  guides,
  formTourId,
  formCode,
  formPrice,
  formStartDate,
  formEndDate,
  formCapacity,
  formAvailableSeats,
  formTourGuideId,
  formStatus,
  formPickupNote,
  modalLoading,
  modalError,
  onTourChange,
  onCodeChange,
  onPriceChange,
  onStartDateChange,
  onEndDateChange,
  onCapacityChange,
  onAvailableSeatsChange,
  onTourGuideChange,
  onStatusChange,
  onPickupNoteChange,
  onSubmit,
}: DepartureFormModalProps) {
  const lengthError = departureLengthError(
    formStartDate,
    formEndDate,
    tours.find((t) => t.id === formTourId)?.durationDays
  );
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <Calendar size={20} className="text-slate-800 shrink-0" />
            <h3 className="text-base font-extrabold text-slate-900">
              {editingRow
                ? "Chỉnh Sửa Lịch Khởi Hành & Gán HDV"
                : "Thêm Lịch Khởi Hành & Gán HDV"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={onSubmit} className="space-y-4 pt-4">
          {modalError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
              <AlertTriangle size={14} className="shrink-0" />
              <span>{modalError}</span>
            </div>
          )}

          {/* 1. Chọn Tour Du Lịch Áp Dụng * */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Chọn Tour Du Lịch Áp Dụng <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <select
                value={formTourId}
                disabled={Boolean(editingRow)}
                onChange={(e) => onTourChange(Number(e.target.value))}
                className="w-full appearance-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 bg-white hover:border-slate-300 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-500 transition font-medium pr-10 disabled:bg-slate-100 disabled:opacity-75 cursor-pointer"
              >
                <option value={0} disabled>
                  -- Chọn tour du lịch áp dụng --
                </option>
                {tours.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.tourCode})
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
            </div>
          </div>

          {/* 2. Mã Đoàn / Chuyến Đi * & Giá Vé Chuyến (VNĐ/Khách) * */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Mã Đoàn / Chuyến Đi <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formCode}
                onChange={(e) => onCodeChange(e.target.value)}
                placeholder="VD: DEP-HL-2510"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 bg-white hover:border-slate-300 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-500 transition font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Giá Vé Chuyến (VNĐ/Khách) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formPrice}
                onChange={(e) => onPriceChange(e.target.value)}
                placeholder="VD: 3490000"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 bg-white hover:border-slate-300 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-500 transition font-medium"
              />
            </div>
          </div>

          {/* 3. Ngày Bắt Đầu Khởi Hành * & Ngày Kết Thúc (Tự tính theo Tour) * */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Ngày Bắt Đầu Khởi Hành <span className="text-rose-500">*</span>
              </label>
              <DateInputVN
                value={formStartDate}
                onChange={onStartDateChange}
                required
                placeholder="mm/dd/yyyy"
                inputClassName="p-2.5 hover:border-slate-300 focus:border-teal-600 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Ngày Kết Thúc (Tự tính theo Tour) <span className="text-rose-500">*</span>
              </label>
              <DateInputVN
                value={formEndDate}
                onChange={onEndDateChange}
                required
                placeholder="mm/dd/yyyy"
                inputClassName="p-2.5 hover:border-slate-300 focus:border-teal-600 font-medium"
              />
              {lengthError && (
                <p role="alert" className="mt-1 text-[11px] font-semibold text-rose-600">
                  ⚠️ {lengthError}
                </p>
              )}
            </div>
          </div>

          {/* 4. Sức Chứa Tối Đa (Chỗ) * & Số Chỗ Còn Mở Bán * */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Sức Chứa Tối Đa (Chỗ) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="500"
                required
                value={formCapacity}
                onChange={(e) => onCapacityChange(Number(e.target.value))}
                placeholder="20"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 bg-white hover:border-slate-300 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-500 transition font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Số Chỗ Còn Mở Bán <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                max={formCapacity}
                required
                value={formAvailableSeats}
                onChange={(e) => onAvailableSeatsChange(Number(e.target.value))}
                placeholder="20"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 bg-white hover:border-slate-300 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-500 transition font-medium"
              />
            </div>
          </div>

          {/* 5. Phân Công Hướng Dẫn Viên & Trạng Thái Chuyến Đi * */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Phân Công Hướng Dẫn Viên <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={formTourGuideId}
                  onChange={(e) => onTourGuideChange(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 bg-white hover:border-slate-300 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-500 transition font-medium pr-10 cursor-pointer"
                >
                  <option value="">-- Chọn hướng dẫn viên --</option>
                  {guides.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.fullName}
                      {g.phone ? ` (${g.phone})` : ""}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Trạng Thái Chuyến Đi <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={formStatus}
                  onChange={(e) => onStatusChange(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 bg-white hover:border-slate-300 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-500 transition font-medium pr-10 cursor-pointer"
                >
                  <option value="OPEN">Còn chỗ (Mở bán)</option>
                  <option value="IN_PROGRESS">Đang diễn ra</option>
                  <option value="COMPLETED">Đã hoàn thành</option>
                  <option value="CANCELLED">Đã hủy chuyến</option>
                </select>
                <ChevronDown
                  size={16}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
              </div>
            </div>
          </div>

          {/* 6. Điểm Đón & Ghi Chú Vận Hành */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Điểm Đón & Ghi Chú Vận Hành
            </label>
            <input
              type="text"
              value={formPickupNote}
              onChange={(e) => onPickupNoteChange(e.target.value)}
              placeholder="VD: Tập trung tại Nhà Hát Lớn Hà Nội lúc 07:00 sáng. Xe Universe 29 chỗ."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 bg-white hover:border-slate-300 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-500 transition font-medium"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 rounded-xl transition cursor-pointer"
            >
              Hủy Bỏ
            </button>
            <button
              type="submit"
              disabled={modalLoading}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#0f766e] hover:bg-[#115e59] text-white rounded-xl text-xs font-bold shadow-sm transition disabled:opacity-50 cursor-pointer"
            >
              {modalLoading ? (
                <RotateCw size={15} className="animate-spin" />
              ) : (
                <Save size={15} />
              )}
              <span>Lưu Thông Tin Chuyến Đi</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
