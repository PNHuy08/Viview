"use client";

import React, { useEffect } from "react";
import { Trash2 } from "lucide-react";
import type { MediaItem } from "../types/media";

interface MediaDeleteModalProps {
  deleteTarget: MediaItem | null;
  onClose: () => void;
  onConfirm: () => void;
}

export default function MediaDeleteModal({
  deleteTarget,
  onClose,
  onConfirm,
}: MediaDeleteModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    if (deleteTarget) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [deleteTarget, onClose]);

  if (!deleteTarget) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center space-y-4 animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <Trash2 size={24} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-800">Xác Nhận Xóa Hình Ảnh?</h3>
          <p className="text-xs text-slate-500 mt-1">
            Bạn có chắc chắn muốn xóa ảnh <b>"{deleteTarget.title}"</b> khỏi thư viện?
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
          >
            Hủy Bỏ
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-xs transition cursor-pointer"
          >
            Xác Nhận Xóa
          </button>
        </div>
      </div>
    </div>
  );
}
