"use client";

import { useState, useEffect, useCallback } from "react";
import { Image as ImageIcon, X, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { TourImageItem } from "../types/tour";

interface TourGalleryProps {
  images: Array<{ id?: number; imageUrl: string; isCover?: boolean; displayOrder?: number }> | string[];
  title: string;
}

const DEFAULT_GALLERY_FALLBACKS = [
  "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1750511232590-b76e256b006f?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
];

export default function TourGallery({ images, title }: TourGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Normalize image list and place cover image at the very first position
  const rawList: Array<{ url: string; isCover: boolean }> = Array.isArray(images)
    ? images.map((item) => {
        if (typeof item === "string") return { url: item, isCover: false };
        return { url: item.imageUrl, isCover: Boolean(item.isCover) };
      }).filter((item) => Boolean(item.url))
    : [];

  // Sort cover image to front
  const sorted = [...rawList].sort((a, b) => {
    if (a.isCover && !b.isCover) return -1;
    if (!a.isCover && b.isCover) return 1;
    return 0;
  });

  const tourImages = sorted.map((s) => s.url);
  const actualImages = tourImages.length > 0 ? tourImages : DEFAULT_GALLERY_FALLBACKS;

  // Build 5 slots for grid without mixing other unrelated places
  let gridImages = [...actualImages];
  if (gridImages.length < 5) {
    const orig = [...gridImages];
    while (gridImages.length < 5) {
      gridImages.push(orig[gridImages.length % orig.length]);
    }
  }

  const totalCount = tourImages.length > 0 ? tourImages.length : 1;

  const handlePrev = useCallback(() => {
    if (actualImages.length === 0) return;
    setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + actualImages.length) % actualImages.length));
  }, [actualImages.length]);

  const handleNext = useCallback(() => {
    if (actualImages.length === 0) return;
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % actualImages.length));
  }, [actualImages.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, handleNext, handlePrev]);

  // 5-Slot Grid matching user's design: 1 large left, 2x2 grid right
  return (
    <>
      <section className="tour-gallery-grid" aria-label="Bộ sưu tập ảnh tour">
        {/* Main large image (Left) */}
        <div
          className="gallery-main-img-wrapper group"
          onClick={() => setLightboxIndex(0)}
          role="button"
          tabIndex={0}
          aria-label="Xem ảnh chính"
        >
          <img
            src={gridImages[0]}
            alt={`${title} - Ảnh chính`}
            className="gallery-main-img"
          />
        </div>

        {/* 2x2 Sub Images (Right) */}
        <div className="gallery-sub-grid">
          {gridImages.slice(1, 5).map((imgUrl, idx) => {
            const actualIndex = (idx + 1) % actualImages.length;
            const isLast = idx === 3;

            return (
              <div
                key={idx + 1}
                className="gallery-sub-item group"
                onClick={() => setLightboxIndex(actualIndex)}
                role="button"
                tabIndex={0}
                aria-label={`Xem ảnh ${idx + 2}`}
              >
                <img
                  src={imgUrl}
                  alt={`${title} - Ảnh ${idx + 2}`}
                  className="gallery-sub-img"
                />
                {isLast && (
                  <div className="gallery-overlay-btn cursor-pointer">
                    <ImageIcon size={18} className="shrink-0" />
                    <span>Xem tất cả {totalCount} ảnh</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {renderLightbox()}
    </>
  );

  function renderLightbox() {
    if (lightboxIndex === null) return null;

    return (
      <div
        className="lightbox-backdrop"
        onClick={() => setLightboxIndex(null)}
        role="dialog"
        aria-modal="true"
      >
        <div className="lightbox-modal" onClick={(e) => e.stopPropagation()}>
          {/* Header / Controls */}
          <div className="lightbox-header">
            <span className="lightbox-counter">
              {lightboxIndex + 1} / {actualImages.length} - {title}
            </span>
            <button
              type="button"
              className="lightbox-close-btn"
              onClick={() => setLightboxIndex(null)}
              aria-label="Đóng xem ảnh"
            >
              <X size={24} />
            </button>
          </div>

          {/* Main Stage */}
          <div className="lightbox-stage">
            {actualImages.length > 1 && (
              <button
                type="button"
                className="lightbox-nav-btn prev"
                onClick={handlePrev}
                aria-label="Ảnh trước"
              >
                <ChevronLeft size={28} />
              </button>
            )}

            <img
              src={actualImages[lightboxIndex]}
              alt={`${title} - Ảnh ${lightboxIndex + 1}`}
              className="lightbox-main-img"
            />

            {actualImages.length > 1 && (
              <button
                type="button"
                className="lightbox-nav-btn next"
                onClick={handleNext}
                aria-label="Ảnh tiếp"
              >
                <ChevronRight size={28} />
              </button>
            )}
          </div>

          {/* Thumbnail Strip */}
          {actualImages.length > 1 && (
            <div className="lightbox-thumbnails">
              {actualImages.map((thumb, idx) => (
                <button
                  type="button"
                  key={idx}
                  className={`lightbox-thumb-item ${lightboxIndex === idx ? "active" : ""}`}
                  onClick={() => setLightboxIndex(idx)}
                >
                  <img src={thumb} alt={`Thumbnail ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }
}
