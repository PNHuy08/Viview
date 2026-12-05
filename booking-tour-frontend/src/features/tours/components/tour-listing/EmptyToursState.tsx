"use client";

import { Tag } from "lucide-react";

interface EmptyToursStateProps {
  onReset: () => void;
}

export function EmptyToursState({ onReset }: EmptyToursStateProps) {
  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        padding: "48px 24px",
        textAlign: "center",
        border: "1px solid #e2e8f0",
      }}
    >
      <Tag size={42} color="#94a3b8" style={{ margin: "0 auto 16px" }} />
      <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#1e293b", marginBottom: "8px" }}>
        Không tìm thấy tour phù hợp
      </h3>
      <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "20px" }}>
        Hãy thử điều chỉnh bộ lọc giá, thời lượng hoặc tìm kiếm với từ khóa khác.
      </p>
      <button
        type="button"
        onClick={onReset}
        style={{
          padding: "10px 20px",
          backgroundColor: "#0f766e",
          color: "#ffffff",
          border: "none",
          borderRadius: "8px",
          fontWeight: "600",
          fontSize: "14px",
          cursor: "pointer",
        }}
      >
        Xóa tất cả bộ lọc
      </button>
    </div>
  );
}
