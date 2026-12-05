"use client";

import React, { useState } from "react";
import {
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  AlertCircle,
  XCircle,
  RefreshCw,
  MapPin,
  CalendarCheck,
  ChevronRight,
  ShieldAlert,
  Sparkles,
  Plus,
} from "lucide-react";
import type { ManagerGuide, GuideAssignedTour } from "../types/guideManager";
import { formatDateTimeVN, formatDateVN } from "@/lib/utils/date";

interface GuideAssignedToursListProps {
  guide: ManagerGuide;
  onReassignTour: (tour: GuideAssignedTour) => void;
  onAssignNewTour: (guide: ManagerGuide) => void;
}

export default function GuideAssignedToursList({
  guide,
  onReassignTour,
  onAssignNewTour,
}: GuideAssignedToursListProps) {
  const [tab, setTab] = useState<"ALL" | "UPCOMING" | "IN_PROGRESS" | "COMPLETED" | "REJECTED">("ALL");

  const tours = guide.assignedTours || [];

  const filteredTours = tours.filter((t) => {
    if (tab === "ALL") return true;
    if (tab === "UPCOMING") return t.status === "OPEN" && t.assignmentStatus !== "REJECTED";
    if (tab === "IN_PROGRESS") return t.status === "IN_PROGRESS";
    if (tab === "COMPLETED") return t.status === "COMPLETED";
    if (tab === "REJECTED") return t.assignmentStatus === "REJECTED";
    return true;
  });

  const getStatusBadge = (tour: GuideAssignedTour) => {
    if (tour.assignmentStatus === "REJECTED") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
          <XCircle size={13} className="text-rose-600" />
          HDV đã từ chối
        </span>
      );
    }
    if (tour.assignmentStatus === "PENDING") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
          <Clock size={13} className="text-amber-600" />
          Chờ HDV xác nhận
        </span>
      );
    }
    if (tour.status === "IN_PROGRESS") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          Đang dẫn đoàn
        </span>
      );
    }
    if (tour.status === "COMPLETED") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
          <CheckCircle2 size={13} className="text-purple-600" />
          Đã hoàn thành
        </span>
      );
    }
    if (tour.status === "CANCELLED") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
          <AlertCircle size={13} />
          Đoàn đã hủy
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
        <CalendarCheck size={13} className="text-sky-600" />
        Sắp khởi hành
      </span>
    );
  };

  return (
    <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-200 space-y-4 animate-in fade-in duration-200">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <span>Danh sách tour được phân công của</span>
            <span className="text-teal-700 underline decoration-teal-400 underline-offset-2">
              {guide.fullName}
            </span>
            <span className="px-2 py-0.5 text-xs font-medium bg-teal-100 text-teal-800 rounded-full">
              {tours.length} đoàn
            </span>
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi tiến độ nhận tour, tỷ lệ điểm danh hành khách và thời gian hoàn thành từng chuyến.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onAssignNewTour(guide)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
          >
            <Plus size={14} />
            Gán thêm tour
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setTab("ALL")}
          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
            tab === "ALL"
              ? "bg-white text-slate-800 font-semibold shadow-xs border border-slate-200"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Tất cả ({tours.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("UPCOMING")}
          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
            tab === "UPCOMING"
              ? "bg-sky-50 text-sky-700 font-semibold shadow-xs border border-sky-200"
              : "text-slate-500 hover:text-sky-700"
          }`}
        >
          Sắp khởi hành ({tours.filter((t) => t.status === "OPEN" && t.assignmentStatus !== "REJECTED").length})
        </button>
        <button
          type="button"
          onClick={() => setTab("IN_PROGRESS")}
          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
            tab === "IN_PROGRESS"
              ? "bg-emerald-50 text-emerald-700 font-semibold shadow-xs border border-emerald-200"
              : "text-slate-500 hover:text-emerald-700"
          }`}
        >
          Đang dẫn đoàn ({tours.filter((t) => t.status === "IN_PROGRESS").length})
        </button>
        <button
          type="button"
          onClick={() => setTab("COMPLETED")}
          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
            tab === "COMPLETED"
              ? "bg-purple-50 text-purple-700 font-semibold shadow-xs border border-purple-200"
              : "text-slate-500 hover:text-purple-700"
          }`}
        >
          Đã hoàn tất ({tours.filter((t) => t.status === "COMPLETED").length})
        </button>
        {tours.some((t) => t.assignmentStatus === "REJECTED") && (
          <button
            type="button"
            onClick={() => setTab("REJECTED")}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              tab === "REJECTED"
                ? "bg-rose-50 text-rose-700 font-semibold shadow-xs border border-rose-200"
                : "text-slate-500 hover:text-rose-700"
            }`}
          >
            Từ chối ({tours.filter((t) => t.assignmentStatus === "REJECTED").length})
          </button>
        )}
      </div>

      {/* Tour Cards Grid */}
      {filteredTours.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center border border-dashed border-slate-200">
          <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700">Chưa có lịch khởi hành nào trong mục này</p>
          <p className="text-xs text-slate-400 mt-1">
            Bấm nút &quot;Gán thêm tour&quot; để phân công lịch trình mới cho {guide.fullName}.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredTours.map((t) => {
            const checkinPercent =
              t.bookedSeats > 0 ? Math.round((t.checkedInSeats / t.bookedSeats) * 100) : 0;

            return (
              <div
                key={t.departureId}
                className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-teal-300 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar: Code & Status */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-mono font-bold">
                        {t.departureCode}
                      </span>
                      <span className="text-xs text-slate-400 ml-2 font-mono">
                        {t.tourCode}
                      </span>
                    </div>
                    <div>{getStatusBadge(t)}</div>
                  </div>

                  {/* Tour Title */}
                  <h5 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2 hover:text-teal-700">
                    {t.tourTitle}
                  </h5>

                  {/* Date & Time */}
                  <div className="mt-3 space-y-1.5 text-xs text-slate-600 bg-slate-50/70 rounded-lg p-2.5 border border-slate-100">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-slate-400 shrink-0" />
                      <span>
                        <strong className="text-slate-800">Bắt đầu:</strong>{" "}
                        {formatDateTimeVN(t.startAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-slate-400 shrink-0" />
                      <span>
                        <strong className="text-slate-800">Kết thúc:</strong>{" "}
                        {formatDateTimeVN(t.endAt)} ({t.durationDays} ngày)
                      </span>
                    </div>
                  </div>

                  {/* Rejection Warning if rejected */}
                  {t.assignmentStatus === "REJECTED" && (
                    <div className="mt-2 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                      <ShieldAlert size={15} className="text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-rose-900">Lý do HDV từ chối:</p>
                        <p className="text-rose-700 mt-0.5">{t.rejectionReason || "Không nêu rõ lý do"}</p>
                      </div>
                    </div>
                  )}

                  {/* Completed timestamp if completed */}
                  {t.status === "COMPLETED" && t.completedAt && (
                    <div className="mt-2 p-2 rounded-lg bg-purple-50/80 border border-purple-200 text-xs text-purple-800 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-purple-600 shrink-0" />
                      <span>
                        <strong>Hoàn tất chuyến đi lúc:</strong> {formatDateTimeVN(t.completedAt)}
                      </span>
                    </div>
                  )}

                  {/* Passenger & Check-in Stats */}
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Users size={14} className="text-slate-400" />
                      <span>
                        Đặt chỗ: <strong className="text-slate-900">{t.bookedSeats}</strong> / {t.capacity} chỗ
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="font-semibold text-teal-700">
                        Đã check-in: {t.checkedInSeats}/{t.bookedSeats} khách
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar for check-in */}
                  {t.bookedSeats > 0 && (
                    <div className="mt-1.5 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          checkinPercent === 100
                            ? "bg-emerald-500"
                            : checkinPercent > 0
                            ? "bg-teal-500"
                            : "bg-slate-300"
                        }`}
                        style={{ width: `${checkinPercent}%` }}
                      ></div>
                    </div>
                  )}
                </div>

                {/* Actions Footer */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => onReassignTour(t)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-teal-700 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 transition-all"
                  >
                    <RefreshCw size={13} />
                    Đổi HDV khác cho đoàn này
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
