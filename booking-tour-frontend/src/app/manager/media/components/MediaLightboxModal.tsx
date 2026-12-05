"use client";

import React, { useEffect } from "react";
import { Edit3, Copy, X, ExternalLink } from "lucide-react";
import type { MediaItem } from "../types/media";

interface MediaLightboxModalProps {
  previewItem: MediaItem | null;
  onClose: () => void;
  onEdit: (item: MediaItem) => void;
  onCopyLink: (url: string, title: string) => void;
}

export default function MediaLightboxModal({
  previewItem,
  onClose,
  onEdit,
  onCopyLink,
}: MediaLightboxModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    if (previewItem) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [previewItem, onClose]);

  if (!previewItem) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative max-w-3xl w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-teal-600">
              {previewItem.category === "TOUR"
                ? "TOUR MỞ BÁN"
                : previewItem.category === "PLACE"
                ? "ĐỊA ĐIỂM"
                : "BANNER"}
            </span>
            <h3 className="text-sm font-bold truncate max-w-md">{previewItem.title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const itemToEdit = previewItem;
                onClose();
                onEdit(itemToEdit);
              }}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              title="Chỉnh sửa ảnh này"
            >
              <Edit3 size={13} />
              <span>Sửa</span>
            </button>
            <button
              onClick={() => onCopyLink(previewItem.url, previewItem.title)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              title="Sao chép link"
            >
              <Copy size={13} />
              <span>Copy Link</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Image Preview Box */}
        <div className="relative max-h-[65vh] flex items-center justify-center bg-black/40 p-4">
          <img
            src={previewItem.url}
            alt={previewItem.title}
            className="max-h-[60vh] max-w-full object-contain rounded-xl shadow-lg"
          />
        </div>

        {/* Footer Meta */}
        <div className="p-4 bg-slate-950/80 border-t border-slate-800 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <span>📅 Ngày tải lên: <b className="text-slate-200">{previewItem.createdAt}</b></span>
            <span>💾 Dung lượng: <b className="text-slate-200">{previewItem.fileSize}</b></span>
            {previewItem.dimensions && <span>📐 Độ phân giải: <b className="text-slate-200">{previewItem.dimensions}</b></span>}
          </div>
          <a
            href={previewItem.url}
            target="_blank"
            rel="noreferrer"
            className="text-teal-400 hover:text-teal-300 font-semibold flex items-center gap-1"
          >
            <span>Mở ảnh gốc</span>
            <ExternalLink size={12} />
          </a>
        </div>
      </div>
    </div>
  );
}
