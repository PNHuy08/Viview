"use client";

import React, { useEffect } from "react";
import { AlertTriangle, RotateCw } from "lucide-react";
import { formatDateVN } from "@/lib/utils/date";
import type { DepartureRow } from "../types/departureManager";

interface DepartureDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  deletingRow: DepartureRow | null;
  deleteLoading: boolean;
  onConfirm: () => void;
}

export default function DepartureDeleteModal({
  isOpen,
  onClose,
  deletingRow,
  deleteLoading,
  onConfirm,
}: DepartureDeleteModalProps) {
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

  if (!isOpen || !deletingRow) return null;

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 text-rose-600 mb-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center font-bold">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">Xác Nhận Xóa Chuyến Khởi Hành</h3>
            <p className="text-xs text-slate-400">Hành động này không thể hoàn tác</p>
          </div>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed my-4">
          Bạn có chắc chắn muốn xóa chuyến khởi hành mã{" "}
          <strong className="text-slate-800 font-bold">{deletingRow.code}</strong> của tour{" "}
          <strong className="text-slate-800 font-bold">"{deletingRow.tour.title}"</strong> (Khởi
          hành ngày:{" "}
          {deletingRow.departure.startAt
            ? formatDateVN(deletingRow.departure.startAt)
            : "Chưa xác định"}
          )?
        </p>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            disabled={deleteLoading}
            onClick={onConfirm}
            className="flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            {deleteLoading && <RotateCw size={14} className="animate-spin" />}
            Xác Nhận Xóa
          </button>
        </div>
      </div>
    </div>
  );
}
