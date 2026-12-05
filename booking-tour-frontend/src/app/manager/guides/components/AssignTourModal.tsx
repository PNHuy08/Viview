"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Calendar,
  Compass,
  UserCheck,
  Clock,
  AlertTriangle,
  CheckCircle,
  RotateCw,
  Sparkles,
} from "lucide-react";
import type { ManagerGuide, ManagerTourDepartureOption } from "../types/guideManager";
import { formatDateTimeVN } from "@/lib/utils/date";

interface AssignTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  guide: ManagerGuide | null;
  departureOptions: ManagerTourDepartureOption[];
  onAssign: (departureId: number, guideId: number) => Promise<void>;
}

export default function AssignTourModal({
  isOpen,
  onClose,
  guide,
  departureOptions,
  onAssign,
}: AssignTourModalProps) {
  const [selectedDepartureId, setSelectedDepartureId] = useState<number | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterTourKeyword, setFilterTourKeyword] = useState("");

  useEffect(() => {
    if (isOpen) {
      setSelectedDepartureId("");
      setError(null);
      setFilterTourKeyword("");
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

  if (!isOpen || !guide) return null;

  const filteredOptions = departureOptions.filter((opt) => {
    if (!filterTourKeyword.trim()) return true;
    const kw = filterTourKeyword.toLowerCase();
    return (
      opt.tourTitle.toLowerCase().includes(kw) ||
      opt.tourCode.toLowerCase().includes(kw) ||
      opt.departureCode.toLowerCase().includes(kw)
    );
  });

  const selectedDeparture = departureOptions.find((o) => o.departureId === selectedDepartureId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDepartureId) {
      setError("Vui lòng chọn chuyến đi để phân công");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await onAssign(Number(selectedDepartureId), guide.id);
      onClose();
    } catch (err: any) {
      setError(err?.message || "Có lỗi xảy ra khi phân công tour");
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
        className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100 shadow-xs">
              <Calendar size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Phân Công Tour Cho Hướng Dẫn Viên
              </h3>
              <p className="text-xs text-slate-500">
                Gán lịch khởi hành cho{" "}
                <strong className="text-teal-700">{guide.fullName}</strong>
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
          <div className="mt-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2.5">
            <AlertTriangle size={16} className="text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Guide Summary Card */}
          <div className="p-3.5 bg-teal-50/70 border border-teal-100 rounded-2xl flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-xs">
                {guide.fullName.split(" ").slice(-2).map((n) => n[0]).join("")}
              </div>
              <div>
                <p className="font-bold text-slate-900">{guide.fullName}</p>
                <p className="text-slate-500 font-mono">{guide.phone} • {guide.email}</p>
              </div>
            </div>
          </div>

          {/* Departure Search & Select */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Chọn Lịch Khởi Hành / Chuyến Đi <span className="text-rose-500">*</span>
            </label>

            <input
              type="text"
              value={filterTourKeyword}
              onChange={(e) => setFilterTourKeyword(e.target.value)}
              placeholder="Gõ tìm kiếm theo tên tour hoặc mã tour..."
              className="w-full mb-2 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            />

            <div className="max-h-56 overflow-y-auto space-y-2 border border-slate-200 rounded-2xl p-2 bg-slate-50/50">
              {filteredOptions.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  Không tìm thấy chuyến đi nào phù hợp
                </div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = selectedDepartureId === opt.departureId;
                  const isCurrentGuide = opt.currentGuideId === guide.id;

                  return (
                    <div
                      key={opt.departureId}
                      onClick={() => setSelectedDepartureId(opt.departureId)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all text-xs ${
                        isSelected
                          ? "bg-teal-50/80 border-teal-400 ring-1 ring-teal-400 shadow-xs"
                          : "bg-white border-slate-200 hover:border-teal-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono font-bold text-teal-700 bg-teal-100/70 px-1.5 py-0.5 rounded text-[11px]">
                              {opt.departureCode}
                            </span>
                            <span className="text-slate-400 font-mono text-[11px]">
                              {opt.tourCode}
                            </span>
                          </div>
                          <p className="font-bold text-slate-900 line-clamp-1">{opt.tourTitle}</p>
                          <div className="flex items-center gap-3 mt-1.5 text-slate-500 text-[11px]">
                            <span className="flex items-center gap-1">
                              <Calendar size={12} />
                              {formatDateTimeVN(opt.startAt)}
                            </span>
                            <span>➔ {formatDateTimeVN(opt.endAt)}</span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          {isCurrentGuide ? (
                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-semibold">
                              Đang phụ trách
                            </span>
                          ) : opt.currentGuideId ? (
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-[10px]">
                              HDV: {opt.currentGuideName}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full text-[10px] font-semibold">
                              Chưa có HDV
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Selected Warning / Notice */}
          {selectedDeparture && selectedDeparture.currentGuideId && selectedDeparture.currentGuideId !== guide.id && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2">
              <AlertTriangle size={15} className="text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>Lưu ý:</strong> Chuyến đi này hiện đang do{" "}
                <strong>{selectedDeparture.currentGuideName}</strong> phụ trách. Khi xác nhận, hệ thống sẽ chuyển quyền hướng dẫn sang{" "}
                <strong>{guide.fullName}</strong>.
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-50"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={loading || !selectedDepartureId}
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs flex items-center gap-2 transition-all disabled:opacity-50"
            >
              {loading && <RotateCw size={14} className="animate-spin" />}
              Xác nhận phân công
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
