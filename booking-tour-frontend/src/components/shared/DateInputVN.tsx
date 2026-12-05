"use client";

import React, { useState, useEffect, useRef, useLayoutEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from "lucide-react";
import { formatDateVN, isoToVNDate, vnDateToIso } from "@/lib/utils/date";

interface DateInputVNProps {
  value: string; // ISO format: YYYY-MM-DD
  onChange: (isoValue: string) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  min?: string; // YYYY-MM-DD
  max?: string; // YYYY-MM-DD
  className?: string;
  inputClassName?: string;
  showHelperText?: boolean;
  id?: string;
  name?: string;
}

const MONTH_NAMES = [
  "Tháng 1",
  "Tháng 2",
  "Tháng 3",
  "Tháng 4",
  "Tháng 5",
  "Tháng 6",
  "Tháng 7",
  "Tháng 8",
  "Tháng 9",
  "Tháng 10",
  "Tháng 11",
  "Tháng 12",
];

const WEEKDAY_NAMES = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

export default function DateInputVN({
  value,
  onChange,
  placeholder = "dd/mm/yyyy",
  label,
  required = false,
  disabled = false,
  min,
  max,
  className = "",
  inputClassName = "",
  showHelperText = false,
  id,
  name,
}: DateInputVNProps) {
  const [textVal, setTextVal] = useState<string>("");
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [popupPos, setPopupPos] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: 280,
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Parse current value for calendar view
  const parseCurrentDate = (isoStr: string) => {
    if (!isoStr) {
      const now = new Date();
      return { year: now.getFullYear(), month: now.getMonth() };
    }
    const parts = isoStr.split("-").map(Number);
    if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      return { year: parts[0], month: parts[1] - 1 };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  };

  const [viewState, setViewState] = useState(() => parseCurrentDate(value));

  // Sync internal text state when external value changes
  useEffect(() => {
    if (value) {
      setTextVal(isoToVNDate(value));
      const { year, month } = parseCurrentDate(value);
      setViewState({ year, month });
    } else {
      setTextVal("");
    }
  }, [value]);

  // Update popup position
  const updatePosition = useCallback(() => {
    if (!inputRef.current) return;
    const rect = inputRef.current.getBoundingClientRect();
    const popupHeight = 320;
    const popupWidth = 280;

    // Check if space below is sufficient, else flip to above
    const spaceBelow = window.innerHeight - rect.bottom;
    const openAbove = spaceBelow < popupHeight && rect.top > popupHeight;

    let top = openAbove ? rect.top - popupHeight - 6 : rect.bottom + 6;
    let left = rect.left;

    // Keep within right edge
    if (left + popupWidth > window.innerWidth - 16) {
      left = window.innerWidth - popupWidth - 16;
    }
    if (left < 16) left = 16;

    setPopupPos({ top, left, width: popupWidth });
  }, []);

  useLayoutEffect(() => {
    if (isOpen) {
      updatePosition();
    }
  }, [isOpen, updatePosition]);

  // Handle outside click to close popup & window resize/scroll
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        popupRef.current &&
        !popupRef.current.contains(target)
      ) {
        setIsOpen(false);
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

  // Handle manual typing with auto slash formatting
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value;

    // Filter out non-numeric and non-slash characters
    input = input.replace(/[^\d/]/g, "");

    // Auto-insert slashes
    if (input.length === 2 && !input.includes("/")) {
      input = input + "/";
    } else if (input.length === 5 && input.split("/").length === 2) {
      input = input + "/";
    }

    // Limit max length to 10 chars (dd/mm/yyyy)
    if (input.length > 10) {
      input = input.slice(0, 10);
    }

    setTextVal(input);

    if (input.length === 10) {
      const iso = vnDateToIso(input);
      if (iso) {
        onChange(iso);
        const { year, month } = parseCurrentDate(iso);
        setViewState({ year, month });
      }
    } else if (input === "") {
      onChange("");
    }
  };

  const handleBlur = () => {
    if (textVal && textVal.length < 10) {
      setTextVal(value ? isoToVNDate(value) : "");
    } else if (textVal && textVal.length === 10) {
      const iso = vnDateToIso(textVal);
      if (iso) {
        onChange(iso);
      } else {
        setTextVal(value ? isoToVNDate(value) : "");
      }
    }
  };

  // Calendar navigation
  const prevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    setViewState((prev) => {
      if (prev.month === 0) {
        return { year: prev.year - 1, month: 11 };
      }
      return { year: prev.year, month: prev.month - 1 };
    });
  };

  const nextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    setViewState((prev) => {
      if (prev.month === 11) {
        return { year: prev.year + 1, month: 0 };
      }
      return { year: prev.year, month: prev.month + 1 };
    });
  };

  // Generate calendar days for current month/year
  const getCalendarDays = () => {
    const { year, month } = viewState;
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    // In Vietnam, Monday is index 0
    let startDayOfWeek = firstDay.getDay() - 1;
    if (startDayOfWeek === -1) startDayOfWeek = 6; // Sunday -> 6

    const totalDays = lastDay.getDate();
    const days: Array<{ day: number; currentMonth: boolean; iso: string }> = [];

    // Previous month filler days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const d = prevMonthLastDay - i;
      const prevM = month === 0 ? 11 : month - 1;
      const prevY = month === 0 ? year - 1 : year;
      const mm = String(prevM + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      days.push({ day: d, currentMonth: false, iso: `${prevY}-${mm}-${dd}` });
    }

    // Current month days
    for (let d = 1; d <= totalDays; d++) {
      const mm = String(month + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      days.push({ day: d, currentMonth: true, iso: `${year}-${mm}-${dd}` });
    }

    // Next month filler days (fill up to grid multiple of 7)
    const remaining = (7 - (days.length % 7)) % 7;
    for (let d = 1; d <= remaining; d++) {
      const nextM = month === 11 ? 0 : month + 1;
      const nextY = month === 11 ? year + 1 : year;
      const mm = String(nextM + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      days.push({ day: d, currentMonth: false, iso: `${nextY}-${mm}-${dd}` });
    }

    return days;
  };

  const handleSelectDate = (iso: string) => {
    onChange(iso);
    setTextVal(isoToVNDate(iso));
    setIsOpen(false);
  };

  const handleSelectToday = () => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, "0");
    const d = String(today.getDate()).padStart(2, "0");
    const todayIso = `${y}-${m}-${d}`;
    handleSelectDate(todayIso);
  };

  const handleClear = () => {
    onChange("");
    setTextVal("");
    setIsOpen(false);
  };

  const todayIso = (() => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  })();

  const calendarDays = getCalendarDays();

  const calendarDropdown = isOpen && !disabled && mounted ? (
    <div
      ref={popupRef}
      style={{
        position: "fixed",
        top: `${popupPos.top}px`,
        left: `${popupPos.left}px`,
        width: `${popupPos.width}px`,
        zIndex: 99999,
      }}
      className="rounded-2xl bg-white border border-slate-200 shadow-2xl p-3.5 animate-in fade-in zoom-in-95"
    >
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={prevMonth}
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition"
          title="Tháng trước"
        >
          <ChevronLeft size={16} />
        </button>

        <div className="text-xs font-bold text-slate-800">
          {MONTH_NAMES[viewState.month]} {viewState.year}
        </div>

        <button
          type="button"
          onClick={nextMonth}
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition"
          title="Tháng sau"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
        {WEEKDAY_NAMES.map((wd, i) => (
          <span
            key={wd}
            className={`text-[11px] font-bold ${
              i >= 5 ? "text-amber-600" : "text-slate-400"
            }`}
          >
            {wd}
          </span>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map(({ day, currentMonth, iso }) => {
          const isSelected = value === iso;
          const isToday = todayIso === iso;
          const isOutOfRange = Boolean((min && iso < min) || (max && iso > max));

          return (
            <button
              key={iso}
              type="button"
              disabled={isOutOfRange}
              onClick={() => handleSelectDate(iso)}
              className={`h-8 w-8 mx-auto rounded-lg text-xs font-semibold flex items-center justify-center transition ${
                isSelected
                  ? "bg-teal-600 text-white font-bold shadow-sm"
                  : isToday
                  ? "border border-teal-500 text-teal-700 font-bold hover:bg-teal-50"
                  : currentMonth
                  ? "text-slate-700 hover:bg-slate-100"
                  : "text-slate-300 hover:bg-slate-50"
              } ${isOutOfRange ? "opacity-30 cursor-not-allowed" : ""}`}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Quick Footer */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
        <button
          type="button"
          onClick={handleSelectToday}
          className="font-bold text-teal-600 hover:text-teal-700 hover:underline"
        >
          Hôm nay
        </button>

        {!required && value && (
          <button
            type="button"
            onClick={handleClear}
            className="text-slate-400 hover:text-rose-500 flex items-center gap-0.5 font-medium"
          >
            <X size={13} /> Xóa
          </button>
        )}

        <span className="text-[11px] text-slate-400 font-medium">dd/mm/yyyy</span>
      </div>
    </div>
  ) : null;

  return (
    <div className={`relative w-full min-w-0 ${className}`} ref={containerRef}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1 truncate">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      <div className="relative flex items-center w-full min-w-0">
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="text"
          value={textVal}
          onChange={handleInputChange}
          onBlur={handleBlur}
          onClick={() => {
            if (!disabled) {
              setIsOpen(true);
              updatePosition();
            }
          }}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={10}
          className={`w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 bg-white focus:border-teal-500 focus:outline-none transition pr-9 truncate ${
            disabled ? "opacity-60 bg-slate-100 cursor-not-allowed" : ""
          } ${inputClassName}`}
        />

        <button
          type="button"
          tabIndex={-1}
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
          className="absolute right-2.5 text-slate-400 hover:text-teal-600 transition disabled:opacity-40"
          title="Chọn ngày trên lịch (dd/mm/yyyy)"
        >
          <CalendarIcon size={15} />
        </button>
      </div>

      {showHelperText && value && (
        <div className="mt-1 text-[11px] text-teal-700 font-medium flex items-center gap-1">
          <span>📅 {formatDateVN(value, { includeWeekday: true })}</span>
        </div>
      )}

      {mounted && typeof document !== "undefined" && calendarDropdown
        ? createPortal(calendarDropdown, document.body)
        : null}
    </div>
  );
}
