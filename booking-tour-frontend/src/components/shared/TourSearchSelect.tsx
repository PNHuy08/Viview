"use client";

import React, { useState, useEffect, useRef, useLayoutEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Search, ChevronDown, Check, X, Layers, Sparkles } from "lucide-react";
import type { TourCard } from "@/features/tours/types/tour";

interface TourSearchSelectProps {
  tours: TourCard[];
  value: number | "ALL" | string;
  onChange: (val: number | "ALL") => void;
  placeholder?: string;
  allowAll?: boolean;
  allLabel?: string;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export default function TourSearchSelect({
  tours,
  value,
  onChange,
  placeholder = "Chọn tour du lịch...",
  allowAll = false,
  allLabel = "Tất Cả Các Tour",
  label,
  required = false,
  disabled = false,
  className = "",
  id,
}: TourSearchSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [mounted, setMounted] = useState(false);
  const [popupPos, setPopupPos] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: 360,
  });

  const buttonRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const selectedTour =
    value !== "ALL" && value !== 0 && value !== ""
      ? tours.find((t) => String(t.id) === String(value))
      : null;

  const isAllSelected = value === "ALL" || value === "";

  // Update popup position
  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const popupHeight = 340;
    const popupWidth = Math.max(rect.width, 340);

    const spaceBelow = window.innerHeight - rect.bottom;
    const openAbove = spaceBelow < popupHeight && rect.top > popupHeight;

    let top = openAbove ? rect.top - popupHeight - 6 : rect.bottom + 6;
    let left = rect.left;

    if (left + popupWidth > window.innerWidth - 16) {
      left = window.innerWidth - popupWidth - 16;
    }
    if (left < 16) left = 16;

    setPopupPos({ top, left, width: popupWidth });
  }, []);

  useLayoutEffect(() => {
    if (isOpen) {
      updatePosition();
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen, updatePosition]);

  // Outside click & scroll listeners
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        buttonRef.current &&
        !buttonRef.current.contains(target) &&
        popupRef.current &&
        !popupRef.current.contains(target)
      ) {
        setIsOpen(false);
        setSearch("");
      }
    }

    function handleReposition() {
      if (isOpen) updatePosition();
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("scroll", handleReposition, true);
      window.addEventListener("resize", handleReposition);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleReposition, true);
      window.removeEventListener("resize", handleReposition);
    };
  }, [isOpen, updatePosition]);

  // Filtered tours
  const filteredTours = tours.filter((t) => {
    if (!search.trim()) return true;
    const query = search.toLowerCase();
    return (
      t.title.toLowerCase().includes(query) ||
      (t.tourCode && t.tourCode.toLowerCase().includes(query)) ||
      (t.destination && t.destination.toLowerCase().includes(query))
    );
  });

  const handleSelect = (tourId: number | "ALL") => {
    onChange(tourId);
    setIsOpen(false);
    setSearch("");
  };

  const dropdownContent = isOpen && !disabled && mounted ? (
    <div
      ref={popupRef}
      style={{
        position: "fixed",
        top: `${popupPos.top}px`,
        left: `${popupPos.left}px`,
        width: `${popupPos.width}px`,
        zIndex: 99999,
      }}
      className="rounded-2xl bg-white border border-slate-200 shadow-2xl p-2.5 animate-in fade-in zoom-in-95 flex flex-col max-h-[360px]"
    >
      {/* Search Input Box */}
      <div className="relative mb-2 shrink-0">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          ref={searchInputRef}
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên tour, mã tour..."
          className="w-full pl-8 pr-8 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:border-teal-500 focus:outline-none"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Tour List Items */}
      <div className="overflow-y-auto space-y-1 flex-1 pr-1">
        {allowAll && !search && (
          <button
            type="button"
            onClick={() => handleSelect("ALL")}
            className={`w-full text-left p-2 rounded-xl flex items-center justify-between transition ${
              isAllSelected
                ? "bg-teal-50 text-teal-800 font-bold border border-teal-200"
                : "hover:bg-slate-50 text-slate-700 font-medium"
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs">
              <div className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center text-teal-700 shrink-0 font-bold">
                <Layers size={15} />
              </div>
              <div>
                <div>{allLabel}</div>
                <div className="text-[10px] text-slate-400 font-normal">
                  Toàn bộ danh sách ({tours.length} tour)
                </div>
              </div>
            </div>
            {isAllSelected && <Check size={16} className="text-teal-600" />}
          </button>
        )}

        {filteredTours.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            Không tìm thấy tour nào khớp với từ khóa "{search}"
          </div>
        ) : (
          filteredTours.map((tour) => {
            const isSelected = String(tour.id) === String(value);
            return (
              <button
                key={tour.id}
                type="button"
                onClick={() => handleSelect(tour.id)}
                className={`w-full text-left p-2 rounded-xl flex items-center justify-between gap-3 transition ${
                  isSelected
                    ? "bg-teal-50/80 border border-teal-200 shadow-2xs"
                    : "hover:bg-slate-50 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="relative w-9 h-9 rounded-lg overflow-hidden shrink-0 bg-slate-100 border border-slate-200">
                    <Image
                      src={
                        tour.imageUrl ||
                        "https://images.unsplash.com/photo-1528127269322-539801943592?w=100&auto=format&fit=crop&q=80"
                      }
                      alt={tour.title}
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="36px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-[9px] font-extrabold text-teal-700 bg-teal-50 px-1.5 py-0.2 rounded border border-teal-200">
                        {tour.tourCode}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">
                        {tour.durationDays}N{tour.durationDays > 1 ? `${tour.durationDays - 1}Đ` : ""}
                      </span>
                    </div>
                    <div className="font-bold text-slate-800 text-xs truncate mt-0.5">
                      {tour.title}
                    </div>
                  </div>
                </div>

                {isSelected && <Check size={16} className="text-teal-600 shrink-0" />}
              </button>
            );
          })
        )}
      </div>
    </div>
  ) : null;

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      <button
        ref={buttonRef}
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            setIsOpen((prev) => {
              const next = !prev;
              if (next) updatePosition();
              return next;
            });
          }
        }}
        className={`w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-left bg-white focus:border-teal-500 focus:outline-none flex items-center justify-between gap-2 transition ${
          disabled ? "opacity-60 bg-slate-100 cursor-not-allowed" : "hover:border-slate-300"
        } ${isOpen ? "border-teal-500 ring-2 ring-teal-50" : ""}`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {selectedTour ? (
            <>
              <div className="relative w-6 h-6 rounded-md overflow-hidden shrink-0 bg-slate-100 border border-slate-200">
                <Image
                  src={
                    selectedTour.imageUrl ||
                    "https://images.unsplash.com/photo-1528127269322-539801943592?w=100&auto=format&fit=crop&q=80"
                  }
                  alt={selectedTour.title}
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="24px"
                />
              </div>
              <div className="truncate font-semibold text-slate-800 flex items-center gap-1.5">
                <span className="font-mono text-[10px] font-bold text-teal-700 bg-teal-50 px-1 rounded border border-teal-200">
                  {selectedTour.tourCode}
                </span>
                <span className="truncate">{selectedTour.title}</span>
              </div>
            </>
          ) : isAllSelected && allowAll ? (
            <div className="flex items-center gap-2 text-slate-700 font-semibold">
              <Layers size={14} className="text-teal-600" />
              <span>{allLabel}</span>
              <span className="text-[10px] text-slate-400 font-normal">
                ({tours.length} tour)
              </span>
            </div>
          ) : (
            <span className="text-slate-400">{placeholder}</span>
          )}
        </div>

        <ChevronDown
          size={15}
          className={`text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-teal-600" : ""
          }`}
        />
      </button>

      {mounted && typeof document !== "undefined" && dropdownContent
        ? createPortal(dropdownContent, document.body)
        : null}
    </div>
  );
}
