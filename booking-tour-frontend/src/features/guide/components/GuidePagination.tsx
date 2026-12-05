import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export default function GuidePagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: Props) {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "16px 20px",
        borderTop: "1px solid #f1f5f9",
        flexWrap: "wrap",
        gap: "12px",
      }}
    >
      <div style={{ fontSize: "13px", color: "#64748b" }}>
        Hiển thị <strong style={{ color: "#0f172a" }}>{startItem} - {endItem}</strong> trên tổng số <strong style={{ color: "#0f172a" }}>{totalItems}</strong> chuyến đi
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
            padding: "6px 12px",
            fontSize: "13px",
            fontWeight: 500,
            borderRadius: "6px",
            border: "1px solid #e2e8f0",
            background: currentPage === 1 ? "#f8fafc" : "#ffffff",
            color: currentPage === 1 ? "#94a3b8" : "#334155",
            cursor: currentPage === 1 ? "not-allowed" : "pointer",
          }}
        >
          <ChevronLeft size={16} /> Trước
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            style={{
              minWidth: "32px",
              height: "32px",
              padding: "0 6px",
              fontSize: "13px",
              fontWeight: 600,
              borderRadius: "6px",
              border: page === currentPage ? "1px solid #0284c7" : "1px solid #e2e8f0",
              background: page === currentPage ? "#0284c7" : "#ffffff",
              color: page === currentPage ? "#ffffff" : "#475569",
              cursor: "pointer",
            }}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
            padding: "6px 12px",
            fontSize: "13px",
            fontWeight: 500,
            borderRadius: "6px",
            border: "1px solid #e2e8f0",
            background: currentPage === totalPages ? "#f8fafc" : "#ffffff",
            color: currentPage === totalPages ? "#94a3b8" : "#334155",
            cursor: currentPage === totalPages ? "not-allowed" : "pointer",
          }}
        >
          Sau <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
