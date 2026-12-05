"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

export interface SelectOption {
  readonly value: string | number;
  readonly label: string;
  readonly icon?: React.ReactNode;
}

interface SelectDropdownProps {
  options: readonly SelectOption[];
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
  buttonClassName?: string;
  disabled?: boolean;
}

export function SelectDropdown({
  options,
  value,
  onChange,
  placeholder = "Chọn...",
  label,
  className = "",
  buttonClassName = "",
  disabled = false,
}: SelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => String(opt.value) === String(value));

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className={`relative w-full min-w-0 ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-teal-700 mb-1 truncate">
          {label}
        </label>
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={`w-full min-w-0 flex items-center justify-between gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-800 transition hover:border-slate-300 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-50 ${
          disabled ? "opacity-60 cursor-not-allowed bg-slate-50" : "cursor-pointer"
        } ${isOpen ? "border-teal-500 ring-2 ring-teal-50" : ""} ${buttonClassName}`}
      >
        <span className="flex items-center gap-1.5 min-w-0 flex-1 truncate text-left">
          {selectedOption?.icon && <span className="shrink-0">{selectedOption.icon}</span>}
          <span className="truncate block">{selectedOption ? selectedOption.label : placeholder}</span>
        </span>
        <ChevronDown
          size={14}
          className={`shrink-0 text-slate-400 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-teal-600" : ""
          }`}
        />
      </button>

      {isOpen && !disabled && (
        <div className="absolute left-0 top-full mt-1.5 min-w-[200px] w-max max-w-[280px] max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl z-50">
          {options.map((option) => {
            const isSelected = String(option.value) === String(value);
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(String(option.value));
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 text-xs rounded-lg text-left transition ${
                  isSelected
                    ? "bg-teal-50 font-bold text-teal-800"
                    : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-2 truncate flex-1 min-w-0">
                  {option.icon && <span className="shrink-0">{option.icon}</span>}
                  <span className="truncate">{option.label}</span>
                </span>
                {isSelected && <Check size={14} className="shrink-0 text-teal-600 ml-2" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SelectDropdown;
