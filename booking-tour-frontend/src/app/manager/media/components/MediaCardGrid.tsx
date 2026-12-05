"use client";

import React from "react";
import {
  FileImage,
  Eye,
  Folder,
  Link as LinkIcon,
  Edit3,
  ExternalLink,
  Trash2,
} from "lucide-react";
import type { MediaItem } from "../types/media";

interface MediaCardGridProps {
  items: MediaItem[];
  onPreview: (item: MediaItem) => void;
  onEdit: (item: MediaItem) => void;
  onDelete: (item: MediaItem) => void;
  onCopyLink: (url: string, title: string) => void;
}

export default function MediaCardGrid({
  items,
  onPreview,
  onEdit,
  onDelete,
  onCopyLink,
}: MediaCardGridProps) {
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 space-y-3">
        <FileImage size={40} className="mx-auto text-slate-300" />
        <h3 className="font-bold text-slate-700 text-sm">Không tìm thấy hình ảnh phù hợp</h3>
        <p className="text-xs max-w-sm mx-auto text-slate-400">
          Hãy thử tìm kiếm với từ khóa khác hoặc bấm nút thêm ảnh mới để bổ sung vào thư viện.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {items.map((item) => {
        const isTour = item.category === "TOUR";
        const isPlace = item.category === "PLACE";

        return (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs hover:shadow-md transition-all group flex flex-col"
          >
            {/* Image Cover Container */}
            <div
              className="relative h-44 overflow-hidden bg-slate-100 cursor-pointer"
              onClick={() => onPreview(item)}
            >
              <img
                src={item.url}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />

              {/* Badge Top-Left */}
              <span
                className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider shadow-xs ${
                  isTour
                    ? "bg-teal-600 text-white"
                    : isPlace
                    ? "bg-amber-500 text-white"
                    : "bg-purple-600 text-white"
                }`}
              >
                {isTour ? "TOUR MỞ BÁN" : isPlace ? "ĐỊA ĐIỂM" : "BANNER"}
              </span>

              {/* Quick Preview Hover Overlay */}
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="px-3 py-1.5 rounded-xl bg-black/60 text-white text-[11px] font-semibold flex items-center gap-1.5 backdrop-blur-xs">
                  <Eye size={13} /> Xem lớn
                </span>
              </div>
            </div>

            {/* Card Info & Meta */}
            <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h3
                  className="font-bold text-slate-800 text-[13px] line-clamp-1 leading-snug hover:text-[#006b5b] transition cursor-pointer"
                  onClick={() => onPreview(item)}
                  title={item.title}
                >
                  {item.title}
                </h3>

                {item.tourTitle ? (
                  <div className="text-[10.5px] font-bold text-teal-800 bg-teal-50/90 px-2 py-1 rounded-lg border border-teal-200 mt-2 flex items-center gap-1.5 truncate" title={item.tourTitle}>
                    <Folder size={12} className="shrink-0 text-teal-600" />
                    <span className="font-mono text-teal-700 font-extrabold">{item.folderPath || `tours/${item.tourId}/`}</span>
                    <span className="truncate opacity-80">• {item.tourTitle}</span>
                  </div>
                ) : item.folderPath ? (
                  <div className="text-[10.5px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 mt-2 flex items-center gap-1.5">
                    <Folder size={11} className="shrink-0 text-slate-500" />
                    <span className="font-mono">{item.folderPath}</span>
                  </div>
                ) : null}

                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                  <span className="flex items-center gap-1">
                    <span>📅</span>
                    <span>{item.createdAt}</span>
                  </span>
                  <span className="flex items-center gap-1 font-medium text-slate-500">
                    <span>💾</span>
                    <span>{item.fileSize}</span>
                  </span>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onCopyLink(item.url, item.title)}
                  className="flex-1 flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-xl border border-slate-200 hover:border-[#006b5b] hover:text-[#006b5b] text-slate-600 text-xs font-semibold bg-slate-50/50 hover:bg-teal-50/40 transition cursor-pointer"
                  title="Sao chép URL hình ảnh"
                >
                  <LinkIcon size={12} />
                  <span>Link</span>
                </button>

                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  className="p-1.5 rounded-xl border border-slate-200 hover:bg-teal-50 hover:text-[#006b5b] hover:border-teal-200 text-slate-500 transition cursor-pointer"
                  title="Chỉnh sửa thông tin hình ảnh"
                >
                  <Edit3 size={13} />
                </button>

                <button
                  type="button"
                  onClick={() => window.open(item.url, "_blank")}
                  className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-500 transition cursor-pointer"
                  title="Mở ảnh gốc trong tab mới"
                >
                  <ExternalLink size={13} />
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(item)}
                  className="p-1.5 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-400 transition cursor-pointer"
                  title="Xóa hình ảnh"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
