"use client";

import React, { useEffect } from "react";
import { CheckCircle2, X, Calendar, Users } from "lucide-react";
import type { GuideDeparture } from "../types/guide";
import { formatDateVN } from "@/lib/utils/date";

interface Props {
  departure: GuideDeparture | null;
  isOpen: boolean;
  isLoading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function CompleteDepartureModal({
  departure,
  isOpen,
  isLoading,
  onClose,
  onConfirm,
}: Props) {
  // Đóng modal khi bấm phím ESC
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !departure) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-600">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Xác Nhận Hoàn Thành Chuyến Đi
              </h3>
              <p className="text-xs text-slate-500">
                Hoàn tất điều hành và tự động mở đánh giá cho khách
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng modal"
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* Thông tin chuyến đi */}
        <div className="my-5 rounded-xl border border-slate-100 bg-slate-50 p-4">
          <div className="font-bold text-slate-900 text-sm mb-1">
            {departure.tourTitle}
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span className="font-semibold text-sky-600">
              Mã chuyến: {departure.departureCode}
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={13} className="text-slate-400" />
              {formatDateVN(departure.startAt)} - {formatDateVN(departure.endAt)}
            </span>
            <span className="flex items-center gap-1">
              <Users size={13} className="text-slate-400" />
              {departure.bookedSeats} / {departure.capacity} khách
            </span>
          </div>
        </div>

        {/* Xác nhận kết thúc chuyến đi */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-xs text-slate-600 mb-6">
          Bạn có chắc chắn muốn xác nhận kết thúc chuyến đi này không? Lịch trình sẽ được lưu vào danh sách đã hoàn thành.
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Hủy Bỏ
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 hover:bg-emerald-700 disabled:opacity-50"
          >
            <CheckCircle2 size={18} />
            {isLoading ? "Đang xử lý..." : "Xác Nhận Hoàn Thành"}
          </button>
        </div>
      </div>
    </div>
  );
}