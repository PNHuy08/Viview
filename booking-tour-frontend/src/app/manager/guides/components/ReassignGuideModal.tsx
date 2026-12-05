"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  RefreshCw,
  UserCheck,
  AlertTriangle,
  Calendar,
  RotateCw,
  CheckCircle,
} from "lucide-react";
import type { ManagerGuide, GuideAssignedTour } from "../types/guideManager";
import { formatDateTimeVN } from "@/lib/utils/date";

interface ReassignGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  tour: GuideAssignedTour | null;
  guides: ManagerGuide[];
  currentGuideId?: number;
  onReassign: (departureId: number, newGuideId: number) => Promise<void>;
}

export default function ReassignGuideModal({
  isOpen,
  onClose,
  tour,
  guides,
  currentGuideId,
  onReassign,
}: ReassignGuideModalProps) {
  const [selectedGuideId, setSelectedGuideId] = useState<number | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedGuideId("");
      setError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen || !tour) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGuideId) {
      setError("Vui lòng chọn Hướng dẫn viên mới");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await onReassign(tour.departureId, Number(selectedGuideId));
      onClose();
    } catch (err: any) {
      setError(err?.message || "Có lỗi xảy ra khi đổi hướng dẫn viên");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 shadow-xs">
              <RefreshCw size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Đổi Hướng Dẫn Viên Khác
              </h3>
              <p className="text-xs text-slate-500">
                Chuyển giao quyền phụ trách chuyến đi cho HDV mới
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100 transition-all"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2">
            <AlertTriangle size={15} className="text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Departure Summary Card */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                {tour.departureCode}
              </span>
              <span className="text-slate-500 font-mono">{tour.tourCode}</span>
            </div>
            <p className="font-bold text-slate-900 text-sm">{tour.tourTitle}</p>
            <div className="flex items-center gap-2 text-slate-500 text-[11px]">
              <Calendar size={13} />
              <span>Khởi hành: {formatDateTimeVN(tour.startAt)}</span>
            </div>
          </div>

          {/* Guide Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Chọn Hướng Dẫn Viên Thay Thế <span className="text-rose-500">*</span>
            </label>
            <div className="space-y-2 max-h-52 overflow-y-auto border border-slate-200 rounded-2xl p-2 bg-slate-50/50">
              {guides
                .filter((g) => g.id !== currentGuideId && g.active)
                .map((g) => {
                  const isSelected = selectedGuideId === g.id;
                  const isAvailable = g.currentStatus === "AVAILABLE";

                  return (
                    <div
                      key={g.id}
                      onClick={() => setSelectedGuideId(g.id)}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between text-xs ${
                        isSelected
                          ? "bg-teal-50 border-teal-400 ring-1 ring-teal-400 shadow-xs"
                          : "bg-white border-slate-200 hover:border-teal-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-xs">
                          {g.fullName.split(" ").slice(-2).map((n) => n[0]).join("")}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{g.fullName}</p>
                          <p className="text-[11px] text-slate-500 font-mono">{g.phone || g.email}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        {isAvailable ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                            Sẵn sàng
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800">
                            Đang dẫn đoàn
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading || !selectedGuideId}
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs flex items-center gap-2 transition-all disabled:opacity-50"
            >
              {loading && <RotateCw size={14} className="animate-spin" />}
              Đổi hướng dẫn viên
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
