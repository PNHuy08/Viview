"use client";

import React from "react";
import {
  Image as ImageIcon,
  UploadCloud,
  RotateCw,
  Plus,
  Star,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { PRESET_IMAGES } from "../../utils/tourDateUtils";

export interface GalleryImageEntry {
  id?: number;
  url: string;
  file?: File;
  isCover: boolean;
}

interface TourMediaUploadSectionProps {
  galleryImages: GalleryImageEntry[];
  inputUrl: string;
  batchUploadStatus: string | null;
  uploading: boolean;
  onBatchFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAddUrlImage: (urlToAdd?: string) => void;
  onSetCoverImage: (index: number) => void;
  onRemoveImage: (index: number) => void;
  onInputUrlChange: (val: string) => void;
}

export default function TourMediaUploadSection({
  galleryImages,
  inputUrl,
  batchUploadStatus,
  uploading,
  onBatchFileUpload,
  onAddUrlImage,
  onSetCoverImage,
  onRemoveImage,
  onInputUrlChange,
}: TourMediaUploadSectionProps) {
  return (
    <div className="rounded-2xl border border-teal-200/90 bg-teal-50/20 p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
          <ImageIcon size={15} className="text-teal-700" />
          <span>Kho Hình Ảnh Tour ({galleryImages.length} ảnh)</span>
          <span className="text-[11px] font-normal text-slate-500">
            • Ảnh có ⭐ sẽ hiển thị trên Card Tour
          </span>
        </div>

        {/* Batch Upload Button */}
        <label
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer transition ${uploading ? "opacity-50 cursor-not-allowed" : ""
            }`}
        >
          {uploading ? (
            <RotateCw size={13} className="animate-spin text-white" />
          ) : (
            <UploadCloud size={14} className="text-white" />
          )}
          <span>{uploading ? "Đang tải ảnh..." : "Upload"}</span>
          <input
            type="file"
            multiple
            accept="image/png, image/jpeg, image/webp, image/gif"
            disabled={uploading}
            className="hidden"
            onChange={onBatchFileUpload}
          />
        </label>
      </div>

      {batchUploadStatus && (
        <div className="p-2.5 rounded-xl bg-teal-100/80 border border-teal-300 text-teal-900 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 size={15} className="text-teal-700 shrink-0" />
          <span>{batchUploadStatus}</span>
        </div>
      )}

      {/* Direct URL Input Row */}
      <div className="flex items-center gap-2">
        <input
          type="url"
          className="flex-1 rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition"
          value={inputUrl}
          onChange={(e) => onInputUrlChange(e.target.value)}
          placeholder="Hoặc dán URL ảnh trực tiếp từ mạng (HTTPS)..."
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onAddUrlImage();
            }
          }}
        />
        <button
          type="button"
          onClick={() => onAddUrlImage()}
          className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition shrink-0 flex items-center gap-1 cursor-pointer"
        >
          <Plus size={14} />
          <span>Thêm</span>
        </button>
      </div>

      {/* Grid Preview of All Images */}
      {galleryImages.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
          {galleryImages.map((img, idx) => {
            const isCover = Boolean(img.isCover);
            return (
              <div
                key={idx}
                className={`relative rounded-xl overflow-hidden border-2 bg-slate-100 group transition aspect-4/3 flex flex-col justify-between ${isCover
                  ? "border-teal-600 ring-2 ring-teal-500/20 shadow-sm"
                  : "border-slate-200 hover:border-slate-300"
                  }`}
              >
                {/* Image Thumbnail */}
                <img
                  src={img.url}
                  alt={`Tour photo ${idx + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />

                {/* Cover Badge Top-Left */}
                {isCover ? (
                  <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-teal-700 text-white text-[10px] font-extrabold uppercase tracking-wider shadow-xs flex items-center gap-1">
                    <Star size={10} className="fill-amber-300 text-amber-300" />
                    <span>Ảnh Card</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSetCoverImage(idx)}
                    className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-black/60 hover:bg-teal-700 text-white text-[10px] font-bold shadow-xs opacity-0 group-hover:opacity-100 transition flex items-center gap-1 cursor-pointer"
                    title="Chọn ảnh này làm ảnh bìa đại diện trên Card"
                  >
                    <Star size={10} />
                    <span>Đặt làm ảnh Card</span>
                  </button>
                )}

                {/* Delete Button Top-Right */}
                <button
                  type="button"
                  onClick={() => onRemoveImage(idx)}
                  className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/60 hover:bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition shadow-xs cursor-pointer"
                  title="Xóa ảnh này"
                >
                  <Trash2 size={12} />
                </button>

                {/* Index Tag Bottom-Left */}
                <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/50 text-white text-[9px] font-semibold">
                  #{idx + 1}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-6 text-center text-slate-400 bg-white rounded-xl border border-slate-200">
          <ImageIcon size={28} className="mx-auto mb-1 text-slate-300" />
          <p className="text-xs font-semibold">Chưa có hình ảnh nào cho tour này</p>
          <p className="text-[11px] text-slate-400">Hãy upload ảnh từ máy tính hoặc dán URL vào ô phía trên.</p>
        </div>
      )}
    </div>
  );
}
