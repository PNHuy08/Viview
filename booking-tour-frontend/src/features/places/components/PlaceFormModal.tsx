"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import type { DestinationPlace, PlaceInputPayload, PlaceRegionLabel } from "../types/place";
import { mediaService } from "@/features/media/services/mediaService";
import { X, MapPin, Save, ChevronDown, Image as ImageIcon, UploadCloud, RotateCw, AlertTriangle } from "lucide-react";

interface PlaceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: PlaceInputPayload) => Promise<void>;
  place?: DestinationPlace | null;
}

export default function PlaceFormModal({
  isOpen,
  onClose,
  onSave,
  place,
}: PlaceFormModalProps) {
  const [name, setName] = useState("");
  const [province, setProvince] = useState("");
  // "" = no region chosen yet (new place, or an old place that never had a region)
  const [region, setRegion] = useState<PlaceRegionLabel | "">("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"OPEN" | "HIDDEN">("OPEN");
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [error, setError] = useState<string | null>(null);


  useEffect(() => {
    if (place) {
      setName(place.name || "");
      setProvince(place.province || "");
      setRegion(place.region || "");
      setImageUrl(place.imageUrl || "");
      setDescription(place.description || "");
      setStatus(place.status || "OPEN");
    } else {
      setName("");
      setProvince("");
      setRegion("");
      setImageUrl("");
      setDescription("");
      setStatus("OPEN");
    }
    setImgError(false);
    setError(null);
  }, [place, isOpen]);

  // Handle ESC key to close modal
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

  const defaultThumbnail =
    "https://images.unsplash.com/photo-1528127269322-539801943592?w=500&auto=format&fit=crop&q=80";

  const previewSrc = imageUrl.trim() && !imgError ? imageUrl.trim() : defaultThumbnail;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!region) {
      setError("Vui lòng chọn vùng miền.");
      return;
    }
    try {
      setSubmitting(true);
      setError(null);
      await onSave({
        name: name.trim(),
        province: province.trim(),
        region,
        imageUrl: imageUrl.trim() || undefined,
        description: description.trim(),
        status,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || "Có lỗi xảy ra khi lưu thông tin địa điểm.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
              <MapPin size={17} className="text-[#006b5b]" />
            </div>
            <h3 className="text-base font-bold text-slate-800">
              {place ? "Chỉnh Sửa Địa Điểm" : "Thêm Địa Điểm Mới"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
          {error && (
            <div className="rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-600 border border-rose-200 flex items-center gap-2">
              <AlertTriangle size={15} />
              <span>{error}</span>
            </div>
          )}

          {/* 1. Tên Địa Điểm Tham Quan */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Tên Địa Điểm Tham Quan <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Vịnh Hạ Long & Đảo Cát Bà"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:outline-none transition"
            />
          </div>

          {/* 2. Tỉnh / Thành Phố & Vùng Miền */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tỉnh / Thành Phố <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                placeholder="Quảng Ninh"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Vùng Miền <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  required
                  value={region}
                  onChange={(e) => setRegion(e.target.value as PlaceRegionLabel | "")}
                  className="w-full appearance-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 bg-white focus:border-teal-500 focus:outline-none transition pr-8 cursor-pointer"
                >
                  <option value="" disabled>
                    -- Chọn vùng miền --
                  </option>
                  <option value="MIỀN BẮC">Miền Bắc</option>
                  <option value="MIỀN TRUNG">Miền Trung</option>
                  <option value="MIỀN NAM">Miền Nam</option>
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
              </div>
            </div>
          </div>

          {/* 3. Link Ảnh Đại Diện & Upload Cloudflare R2 */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Ảnh Đại Diện Thắng Cảnh
              </label>
              <label
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-lg text-[11px] font-semibold cursor-pointer transition ${
                  uploading ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {uploading ? (
                  <RotateCw size={12} className="animate-spin text-teal-700" />
                ) : (
                  <UploadCloud size={12} className="text-teal-700" />
                )}
                <span>{uploading ? "Đang tải lên R2..." : "Tải ảnh từ máy (R2)"}</span>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp, image/gif"
                  disabled={uploading}
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploading(true);
                    try {
                      // Existing place: keep its files together in places/{id}/
                      const res = await mediaService.uploadImage(
                        file,
                        place ? { folder: "places", subFolder: place.id } : { folder: "places" }
                      );
                      if (res && res.url) {
                        setImageUrl(res.url);
                        setImgError(false);
                      }
                    } catch (err: any) {
                      alert(err.message || "Không thể tải ảnh lên Cloudflare R2.");
                    } finally {
                      setUploading(false);
                      e.target.value = "";
                    }
                  }}
                />
              </label>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="relative flex-1">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    setImgError(false);
                  }}
                  placeholder="Dán link ảnh hoặc bấm nút Tải ảnh từ máy..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:outline-none transition"
                />
              </div>

              {/* Preview Box */}
              <div className="relative w-12 h-9 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0 shadow-2xs flex items-center justify-center">
                {previewSrc ? (
                  <Image
                    src={previewSrc}
                    alt="Preview"
                    fill
                    unoptimized
                    onError={() => setImgError(true)}
                    className="object-cover"
                    sizes="48px"
                  />
                ) : (
                  <ImageIcon size={16} className="text-slate-400" />
                )}
              </div>
            </div>
          </div>


          {/* 4. Mô Tả Giới Thiệu */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Mô Tả Giới Thiệu
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tóm tắt nét đặc sắc của danh thắng..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:outline-none transition resize-y"
            />
          </div>

          {/* 5. Trạng Thái Khai Thác */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Trạng Thái Khai Thác <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "OPEN" | "HIDDEN")}
                className="w-full appearance-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 bg-white focus:border-teal-500 focus:outline-none transition pr-8 cursor-pointer font-medium"
              >
                <option value="OPEN">Đang Khai Thác Mở Bán</option>
                <option value="HIDDEN">Tạm Dừng Khai Thác (Ẩn)</option>
              </select>
              <ChevronDown
                size={15}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
            </div>
          </div>

          {/* Modal Actions Footer */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-[#006b5b] hover:bg-[#005448] text-white text-xs font-bold shadow-sm transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Save size={14} />
              <span>{submitting ? "Đang lưu..." : "Lưu Địa Điểm"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
