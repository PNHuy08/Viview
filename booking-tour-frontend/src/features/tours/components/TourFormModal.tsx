"use client";

import React from "react";
import type { Category, TourCard, CreateTourPayload, UpdateTourPayload } from "../types/tour";
import { PlusCircle, X, Save } from "lucide-react";
import { useTourFormModal } from "../hooks/useTourFormModal";
import TourBasicInfoSection from "./tour-form/TourBasicInfoSection";
import TourLocationSection from "./tour-form/TourLocationSection";
import TourSeasonScheduleSection from "./tour-form/TourSeasonScheduleSection";
import TourMediaUploadSection, { GalleryImageEntry } from "./tour-form/TourMediaUploadSection";

export type { GalleryImageEntry };

interface TourFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTourPayload | UpdateTourPayload) => Promise<any>;
  initialData?: TourCard | null;
  categories: Category[];
}

export default function TourFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  categories,
}: TourFormModalProps) {
  const form = useTourFormModal({
    isOpen,
    onClose,
    onSubmit,
    initialData,
    categories,
  });

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl relative my-6 overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-100 text-teal-700">
              <PlusCircle size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">
                {form.isEdit ? "Chỉnh Sửa Tour Du Lịch" : "Tạo Tour Du Lịch Mới"}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 rounded-lg p-1 hover:bg-slate-100 transition cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {form.error && (
          <div className="mx-6 mt-4 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-600 border border-rose-200">
            {form.error}
          </div>
        )}

        {/* FORM BODY */}
        <form onSubmit={form.handleFormSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* TÊN TOUR */}
          <TourBasicInfoSection
            title={form.title}
            price={form.price}
            description={form.description}
            categoryId={form.categoryId}
            currentCategoryId={form.currentCategoryId}
            status={form.status}
            categories={categories}
            isEdit={form.isEdit}
            durationDays={form.tourDurationDays}
            onDurationDaysChange={form.setTourDurationDays}
            onTitleChange={form.setTitle}
            onPriceChange={form.setPrice}
            onDescriptionChange={form.setDescription}
            onCategoryIdChange={form.setCategoryId}
            onStatusChange={form.setStatus}
          />

          {/* ĐỊA ĐIỂM CỦA TOUR (vùng miền lấy từ địa điểm) */}
          <TourLocationSection
            places={form.places}
            selectedPlaceId={form.selectedPlaceId}
            currentPlaceId={form.currentPlaceId}
            placesError={form.placesError}
            onSelectPlace={form.handleSelectPlaceFromList}
          />

          {/* MÙA DU LỊCH & LỊCH TRÌNH KHỞI HÀNH */}
          <TourSeasonScheduleSection
            seasons={form.seasons}
            seasonId={form.seasonId}
            selectedSeason={form.selectedSeason}
            seasonsError={form.seasonsError}
            isEdit={form.isEdit}
            onSeasonChange={form.handleSeasonChange}
            // TODO(next task): schedule / duration props move to the Tour Departure form:
            // startDate={form.startDate}
            // endDate={form.endDate}
            // durationDays={form.durationDays}
            // selectedDays={form.selectedDays}
            // isStartInSeason={form.isStartInSeason}
            // generatedDepartures={form.generatedDepartures}
            // onStartDateChange={form.handleStartDateChange}
            // onEndDateChange={form.setEndDate}
            // onDurationChange={form.handleDurationChange}
            // onToggleDay={form.handleToggleDay}
            // onSelectAllDays={form.handleSelectAllDays}
            // onSelectWeekend={form.handleSelectWeekend}
          />

          {/* BỘ SƯU TẬP HÌNH ẢNH (CLOUDFLARE R2) */}
          <TourMediaUploadSection
            galleryImages={form.galleryImages}
            inputUrl={form.inputUrl}
            batchUploadStatus={form.batchUploadStatus}
            uploading={form.uploading}
            onBatchFileUpload={form.handleBatchFileUpload}
            onAddUrlImage={form.handleAddUrlImage}
            onSetCoverImage={form.handleSetCoverImage}
            onRemoveImage={form.handleRemoveImage}
            onInputUrlChange={form.setInputUrl}
          />

          {/* FOOTER BUTTONS */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition border border-slate-200 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={form.loading}
              className="px-5 py-2.5 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition shadow-xs disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
            >
              <Save size={14} />
              {form.loading
                ? "Đang lưu..."
                : form.isEdit
                  ? "Lưu Thay Đổi"
                  : "Lưu & Mở Bán Tour"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
