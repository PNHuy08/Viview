"use client";

import React, { useEffect } from "react";
import {
  X,
  Edit3,
  UploadCloud,
  RotateCw,
  Cloud,
  Save,
  Plus,
} from "lucide-react";
import type { TourCard } from "@/features/tours/types/tour";
import type { MediaItem } from "../types/media";

interface MediaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: MediaItem | null;
  modalTab: "URL" | "R2_UPLOAD";
  onTabChange: (tab: "URL" | "R2_UPLOAD") => void;
  itemTitle: string;
  onItemTitleChange: (title: string) => void;
  itemCategory: "TOUR" | "PLACE" | "BANNER";
  onItemCategoryChange: (cat: "TOUR" | "PLACE" | "BANNER") => void;
  selectedTourId: string;
  onSelectedTourIdChange: (tourId: string) => void;
  toursList: TourCard[];
  itemUrl: string;
  onItemUrlChange: (url: string) => void;
  selectedFile: File | null;
  previewFileUrl: string;
  isUploading: boolean;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function MediaFormModal({
  isOpen,
  onClose,
  editingItem,
  modalTab,
  onTabChange,
  itemTitle,
  onItemTitleChange,
  itemCategory,
  onItemCategoryChange,
  selectedTourId,
  onSelectedTourIdChange,
  toursList,
  itemUrl,
  onItemUrlChange,
  selectedFile,
  previewFileUrl,
  isUploading,
  onFileChange,
  onSubmit,
}: MediaFormModalProps) {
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

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-100 animate-in zoom-in-95 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#006b5b] flex items-center justify-center">
              {editingItem ? <Edit3 size={18} /> : <UploadCloud size={18} />}
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                {editingItem ? "Chỉnh Sửa Thông Tin Hình Ảnh" : "Thêm Hình Ảnh Vào Thư Viện"}
              </h3>
              <p className="text-[11px] text-slate-500">
                Sẵn sàng lưu trữ CDN & Cloudflare R2 Bucket
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Tabs: Dán URL vs Upload File */}
        <div className="flex border-b border-slate-100 bg-slate-50/40 p-1 gap-1 m-4 mb-2 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => onTabChange("URL")}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
              modalTab === "URL"
                ? "bg-white text-[#006b5b] shadow-2xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            🔗 Dán URL Trực Tiếp (CDN)
          </button>
          <button
            type="button"
            onClick={() => onTabChange("R2_UPLOAD")}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
              modalTab === "R2_UPLOAD"
                ? "bg-white text-[#006b5b] shadow-2xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            ☁ Tải File Lên (R2 Bucket)
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={onSubmit} className="p-5 pt-3 space-y-4 overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tiêu Đề / Tên Hình Ảnh <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Ví dụ: Hoàng Hôn Trên Vịnh Hạ Long"
              value={itemTitle}
              onChange={(e) => onItemTitleChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 focus:border-[#006b5b] focus:ring-2 focus:ring-[#006b5b]/10 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Phân Loại Ảnh <span className="text-rose-500">*</span>
            </label>
            <select
              value={itemCategory}
              onChange={(e) => onItemCategoryChange(e.target.value as "TOUR" | "PLACE" | "BANNER")}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 focus:border-[#006b5b] focus:ring-2 focus:ring-[#006b5b]/10 focus:outline-none bg-white cursor-pointer"
            >
              <option value="TOUR">Ảnh Tour Mở Bán (tours/ID/)</option>
              <option value="PLACE">Ảnh Địa Điểm Tham Quan (places/)</option>
              <option value="BANNER">Ảnh Banner & Quảng Cáo (banners/)</option>
            </select>
          </div>

          {itemCategory === "TOUR" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Gói Tour Lưu Trữ (Thư mục R2: tours/ID/)
              </label>
              <select
                value={selectedTourId}
                onChange={(e) => onSelectedTourIdChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 focus:border-[#006b5b] focus:ring-2 focus:ring-[#006b5b]/10 focus:outline-none bg-white cursor-pointer"
              >
                <option value="">📁 tours/ (Chung cho tất cả tour)</option>
                {toursList.map((t) => (
                  <option key={t.id} value={String(t.id)}>
                    📁 tours/{t.id}/ — {t.title} ({t.tourCode})
                  </option>
                ))}
              </select>
              {selectedTourId && (
                <p className="text-[11px] text-teal-700 mt-1 font-medium flex items-center gap-1">
                  <span>✨ Ảnh sẽ được lưu vào:</span>
                  <code className="bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200 font-mono font-bold">
                    tours/{selectedTourId}/
                  </code>
                </p>
              )}
            </div>
          )}

          {modalTab === "URL" ? (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Đường Dẫn URL Ảnh (HTTPS) <span className="text-rose-500">*</span>
              </label>
              <input
                type="url"
                required={modalTab === "URL"}
                placeholder="https://images.unsplash.com/photo-..."
                value={itemUrl}
                onChange={(e) => onItemUrlChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 focus:border-[#006b5b] focus:ring-2 focus:ring-[#006b5b]/10 focus:outline-none"
              />
              {itemUrl && (
                <div className="mt-2.5 rounded-xl overflow-hidden border border-slate-200 h-36 bg-slate-50 relative">
                  <img
                    src={itemUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Chọn File Ảnh Từ Máy Tính (PNG, JPG, WebP)
              </label>
              <div className="border-2 border-dashed border-slate-200 hover:border-[#006b5b] rounded-2xl p-6 text-center bg-slate-50/50 transition cursor-pointer relative">
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={onFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                {isUploading ? (
                  <div className="py-2 flex flex-col items-center justify-center">
                    <RotateCw size={28} className="animate-spin text-[#006b5b] mb-2" />
                    <p className="text-xs font-bold text-slate-700">Đang tải ảnh lên Cloudflare R2...</p>
                  </div>
                ) : (
                  <>
                    <UploadCloud size={28} className="mx-auto text-[#006b5b] mb-2" />
                    <p className="text-xs font-bold text-slate-700">
                      {selectedFile ? selectedFile.name : "Kéo thả ảnh vào đây hoặc bấm để duyệt file"}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Dung lượng tối đa 10MB • Định dạng JPG, PNG, WEBP
                    </p>
                  </>
                )}
              </div>

              {previewFileUrl && (
                <div className="mt-2.5 rounded-xl overflow-hidden border border-slate-200 h-36 bg-slate-50 relative">
                  <img src={previewFileUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          )}

          {/* R2 Information Notice */}
          <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-[11px] text-amber-800 flex items-start gap-2">
            <Cloud size={14} className="shrink-0 mt-0.5 text-amber-600" />
            <span>
              <b>Cloudflare R2 Ready:</b> Khi kết nối R2 Bucket hoàn tất, ảnh tải lên sẽ tự động đồng bộ lên CDN toàn cầu của Cloudflare.
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-[#006b5b] hover:bg-[#005246] text-white shadow-xs transition cursor-pointer"
            >
              {editingItem ? (
                <>
                  <Save size={14} />
                  <span>Lưu Thay Đổi</span>
                </>
              ) : (
                <>
                  <Plus size={14} />
                  <span>Thêm Ảnh</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
