"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function PaginationControls({ currentPage, totalPages, onPageChange }: PaginationControlsProps) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: "8px",
        marginTop: "40px",
      }}
    >
      <PageArrowButton
        disabled={currentPage === 1}
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        direction="prev"
      />

      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
        const isPageActive = page === currentPage;

        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              border: isPageActive ? "1px solid #0f766e" : "1px solid #cbd5e1",
              backgroundColor: isPageActive ? "#0f766e" : "#ffffff",
              color: isPageActive ? "#ffffff" : "#475569",
              fontWeight: "700",
              fontSize: "13.5px",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {page}
          </button>
        );
      })}

      <PageArrowButton
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        direction="next"
      />
    </div>
  );
}

function PageArrowButton({
  disabled,
  direction,
  onClick,
}: {
  disabled: boolean;
  direction: "prev" | "next";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      style={{
        width: "36px",
        height: "36px",
        borderRadius: "8px",
        border: "1px solid #cbd5e1",
        backgroundColor: "#ffffff",
        display: "grid",
        placeItems: "center",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {direction === "prev" ? <ChevronLeft size={16} color="#475569" /> : <ChevronRight size={16} color="#475569" />}
    </button>
  );
}
