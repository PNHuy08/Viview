"use client";

import React from "react";
import Image from "next/image";
import {
  MapPin,
  Clock,
  Calendar,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Eye,
  Trash2,
} from "lucide-react";
import type { TourCard } from "@/features/tours/types/tour";
import { NO_PLACE_LABEL } from "@/features/tours/utils/tourPlace";
import type { DepartureWithMeta } from "./TourDeparturesAccordion";

interface TourRowItemProps {
  tour: TourCard;
  isExpanded: boolean;
  deps: DepartureWithMeta[];
  hasNoDepartures: boolean;
  nearestDep: string;
  formatVND: (num?: number) => string;
  renderStatusBadge: (status?: string, tour?: TourCard) => React.ReactNode;
  onToggleExpand: (tour: TourCard) => void;
  onEditTour: (tour: TourCard) => void;
  onDeleteTour: (tour: TourCard) => void;
  children?: React.ReactNode;
}

export default function TourRowItem({
  tour,
  isExpanded,
  deps,
  hasNoDepartures,
  nearestDep,
  formatVND,
  renderStatusBadge,
  onToggleExpand,
  onEditTour,
  onDeleteTour,
  children,
}: TourRowItemProps) {
  return (
    <div
      className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all duration-200 ${
        tour.status === "DRAFT"
          ? "border-amber-200/90 bg-amber-50/10"
          : hasNoDepartures
          ? "border-amber-100"
          : "border-slate-100"
      }`}
    >
      {/* HÀNG TOUR THU GỌN */}
      <div className="p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors">
        {/* Cột 1: Ảnh + Tên + Địa Điểm */}
        <div className="flex items-center gap-3.5 flex-1 min-w-[320px]">
          <div className="relative w-16 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-100 bg-slate-100">
            <Image
              src={tour.imageUrl || "https://images.unsplash.com/photo-1528127269322-539801943592?w=500&auto=format&fit=crop&q=80"}
              alt={tour.title}
              fill
              unoptimized
              className="object-cover"
              sizes="64px"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-[10px] font-bold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200 whitespace-nowrap shrink-0">
                {tour.tourCode}
              </span>
              <h4 className="font-bold text-slate-800 text-[13px] leading-tight truncate" title={tour.title}>
                {tour.title}
              </h4>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-1">
              <span className="flex items-center gap-1 text-slate-600 font-medium">
                <MapPin size={12} className="text-rose-500" />
                {tour.destination || NO_PLACE_LABEL}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock size={12} className="text-slate-400" />
                {tour.durationDays || 1} Ngày {(tour.durationDays || 1) > 1 ? (tour.durationDays || 1) - 1 + " Đêm" : ""}
              </span>
              <span>•</span>
              <span className="text-slate-500 font-medium">
                {tour.category?.name || "Chưa phân loại"}
              </span>
            </div>
          </div>
        </div>

        {/* Cột 2: Badges */}
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600">
            # QUANH NĂM
          </span>
          {renderStatusBadge(tour.status, tour)}
        </div>

        {/* Cột 3: Giá Tiền */}
        <div className="font-extrabold text-[15px] text-teal-700 min-w-[110px] text-right">
          {formatVND(tour.price || 0)}
        </div>

        {/* Cột 4: Nút Xem Chuyến Đi */}
        {hasNoDepartures ? (
          <button
            onClick={() => onToggleExpand(tour)}
            className="flex items-center gap-2 px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
            title="Tour này chưa có lịch khởi hành nào, bấm để thêm ngay!"
          >
            <AlertTriangle size={14} className="text-amber-100" />
            <span>0 Chuyến Đi</span>
            <span className="text-[10px] font-extrabold text-amber-100 border-l border-amber-400 pl-1.5">
              Chưa có chuyến đi
            </span>
          </button>
        ) : (
          <button
            onClick={() => onToggleExpand(tour)}
            className="flex items-center gap-2 px-3.5 py-2 bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Calendar size={14} className="text-teal-200" />
            <span>{deps.length} Chuyến Đi</span>
            <span className="text-[10px] text-teal-200 font-normal border-l border-teal-700 pl-1.5">
              Gần nhất {nearestDep}
            </span>
          </button>
        )}

        {/* Cột 5: Tag NỔI BẬT */}
        <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-amber-50 text-amber-600 border border-amber-200">
          NỔI BẬT
        </span>

        {/* Cột 6: Action Buttons (^ Đóng, 👁, 🗑) */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onToggleExpand(tour)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer ${
              isExpanded
                ? "bg-teal-800 text-white hover:bg-teal-900"
                : "bg-teal-50 text-teal-700 hover:bg-teal-100"
            }`}
          >
            {isExpanded ? (
              <>
                <ChevronUp size={14} />
                <span>Đóng</span>
              </>
            ) : (
              <>
                <ChevronDown size={14} />
                <span>Mở Rộng</span>
              </>
            )}
          </button>

          <button
            onClick={() => onEditTour(tour)}
            className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-teal-700 transition cursor-pointer"
            title="Chỉnh sửa tour"
          >
            <Eye size={14} />
          </button>

          <button
            onClick={() => onDeleteTour(tour)}
            className={
              tour.status === "INACTIVE"
                ? "p-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                : "p-2 rounded-xl border border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition cursor-pointer"
            }
            title={tour.status === "INACTIVE" ? "Xóa vĩnh viễn tour" : "Chuyển tour sang Tạm Dừng (giữ lại các chuyến khởi hành hiện có)"}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* ACCORDION EXPANDED PANEL */}
      {isExpanded && children}
    </div>
  );
}
