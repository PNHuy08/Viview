"use client";

import React, { useState } from "react";
import {
  Star,
  Phone,
  Mail,
  CalendarPlus,
  ChevronDown,
  ChevronUp,
  UserCheck,
  Compass,
  AlertCircle,
} from "lucide-react";
import type { ManagerGuide, GuideAssignedTour } from "../types/guideManager";
import GuideAssignedToursList from "./GuideAssignedToursList";

interface GuideTableProps {
  guides: ManagerGuide[];
  loading: boolean;
  onOpenAssignModal: (guide: ManagerGuide) => void;
  onOpenReassignModal: (tour: GuideAssignedTour, guideId: number) => void;
}

export default function GuideTable({
  guides,
  loading,
  onOpenAssignModal,
  onOpenReassignModal,
}: GuideTableProps) {
  const [expandedGuideIds, setExpandedGuideIds] = useState<number[]>([]);

  const toggleExpand = (id: number) => {
    setExpandedGuideIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getInitials = (name?: string) => {
    if (!name) return "HD";
    return name
      .trim()
      .split(" ")
      .slice(-2)
      .map((p) => p[0])
      .join("")
      .toUpperCase();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="p-8 text-center text-slate-400 text-sm animate-pulse space-y-3">
          <div className="w-10 h-10 border-3 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p>Đang tải danh sách đội ngũ hướng dẫn viên...</p>
        </div>
      </div>
    );
  }

  if (guides.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-12 text-center">
        <UserCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <h4 className="text-base font-bold text-slate-800 mb-1">
          Không tìm thấy hướng dẫn viên nào
        </h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Thử thay đổi từ khóa tìm kiếm hoặc kiểm tra lại danh sách tài khoản trong hệ thống.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <th className="py-4 px-4 sm:px-6 w-14 text-center">STT</th>
              <th className="py-4 px-4 min-w-[280px]">HƯỚNG DẪN VIÊN</th>
              <th className="py-4 px-4 min-w-[180px]">ĐÁNH GIÁ KHÁCH HÀNG</th>
              <th className="py-4 px-4 min-w-[200px]">TÌNH TRẠNG</th>
              <th className="py-4 px-4 sm:px-6 min-w-[180px] text-right">THAO TÁC</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {guides.map((guide, index) => {
              const isExpanded = expandedGuideIds.includes(guide.id);
              const isAvailable = guide.currentStatus === "AVAILABLE";
              const isOnTour = guide.currentStatus === "ON_TOUR";

              return (
                <React.Fragment key={guide.id}>
                  <tr
                    className={`hover:bg-slate-50/80 transition-colors ${
                      isExpanded ? "bg-teal-50/30" : ""
                    }`}
                  >
                    {/* STT */}
                    <td className="py-4 px-4 sm:px-6 text-center font-semibold text-slate-400">
                      #{index + 1}
                    </td>

                    {/* HƯỚNG DẪN VIÊN */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative shrink-0">
                          {guide.picture ? (
                            <img
                              src={guide.picture}
                              alt={guide.fullName}
                              className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-xs"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-600 to-emerald-700 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                              {getInitials(guide.fullName)}
                            </div>
                          )}
                          <span
                            className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
                              isAvailable
                                ? "bg-emerald-500"
                                : isOnTour
                                ? "bg-amber-500"
                                : "bg-slate-400"
                            }`}
                          />
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">
                              {guide.fullName}
                            </span>
                            {guide.assignedTours && guide.assignedTours.length > 0 && (
                              <button
                                type="button"
                                onClick={() => toggleExpand(guide.id)}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700 hover:bg-teal-100 transition-all cursor-pointer"
                                title="Xem danh sách tour đang phụ trách"
                              >
                                {guide.assignedTours.length} đoàn
                                {isExpanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5 flex-wrap">
                            {guide.phone && (
                              <span className="flex items-center gap-1">
                                <Phone size={11} className="text-slate-400" />
                                {guide.phone}
                              </span>
                            )}
                            {guide.phone && guide.email && <span>•</span>}
                            {guide.email && (
                              <span className="flex items-center gap-1 font-mono text-slate-400">
                                <Mail size={11} className="text-slate-400" />
                                {guide.email}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* ĐÁNH GIÁ KHÁCH HÀNG */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1.5">
                        <Star size={15} className="fill-amber-400 text-amber-400 shrink-0" />
                        <span className="font-bold text-slate-800 text-sm">
                          {guide.averageRating ? guide.averageRating.toFixed(2) : "4.90"}
                        </span>
                        <span className="text-slate-400 text-[11px]">
                          ({guide.totalDepartures || 0} đoàn)
                        </span>
                      </div>
                    </td>

                    {/* TÌNH TRẠNG */}
                    <td className="py-4 px-4">
                      {isAvailable ? (
                        <div className="inline-flex items-center gap-2 font-bold text-xs text-slate-800 tracking-wide">
                          <span className="w-2.5 h-2.5 rounded-full bg-slate-800 ring-4 ring-slate-200" />
                          <span>SẴN SÀNG DẪN ĐOÀN</span>
                        </div>
                      ) : isOnTour ? (
                        <div className="inline-flex items-center gap-2 font-bold text-xs text-amber-700 tracking-wide">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-4 ring-amber-100 animate-pulse" />
                          <span>ĐANG DẪN ĐOÀN</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2 font-bold text-xs text-slate-500 tracking-wide">
                          <span className="w-2.5 h-2.5 rounded-full bg-slate-400 ring-4 ring-slate-100" />
                          <span>TẠM DỪNG HOẠT ĐỘNG</span>
                        </div>
                      )}
                    </td>

                    {/* THAO TÁC */}
                    <td className="py-4 px-4 sm:px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenAssignModal(guide)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-teal-700 hover:text-white bg-white hover:bg-teal-600 border border-teal-600/40 hover:border-teal-600 shadow-xs hover:shadow-md transition-all cursor-pointer"
                        >
                          <CalendarPlus size={14} />
                          Gán Tour
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleExpand(guide.id)}
                          className={`p-2 rounded-xl border transition-all ${
                            isExpanded
                              ? "bg-teal-600 text-white border-teal-600"
                              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                          }`}
                          title={isExpanded ? "Thu gọn chi tiết" : "Xem các tour phụ trách"}
                        >
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Expanded Row for Assigned Tours */}
                  {isExpanded && (
                    <tr className="bg-slate-50/50">
                      <td colSpan={5} className="p-4 sm:p-6 pt-2">
                        <GuideAssignedToursList
                          guide={guide}
                          onAssignNewTour={onOpenAssignModal}
                          onReassignTour={(tour) => onOpenReassignModal(tour, guide.id)}
                        />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
