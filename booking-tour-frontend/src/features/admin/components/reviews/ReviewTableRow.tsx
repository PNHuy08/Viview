"use client";

import Link from "next/link";
import { AlertTriangle, ExternalLink, Eye, EyeOff, Loader2, ShieldCheck, Trash2 } from "lucide-react";
import type { Review } from "@/features/reviews/types/review";

interface ReviewTableRowProps {
  review: Review;
  index: number;
  isProcessing: boolean;
  onToggleStatus: (review: Review) => void;
  onDismissReport?: (id: number) => void;
  onDelete: (id: number) => void;
}

function getInitials(name?: string) {
  if (!name) return "KH";
  return (
    name
      .trim()
      .split(" ")
      .map((part) => part[0])
      .slice(-2)
      .join("")
      .toUpperCase() || "KH"
  );
}

function formatDate(isoDate?: string) {
  if (!isoDate) return "--/--/----";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return `${String(date.getDate()).padStart(2, "0")}/${String(
    date.getMonth() + 1,
  ).padStart(2, "0")}/${date.getFullYear()}`;
}

function getRoleBadge(role?: string) {
  const normalized = (role || "").toUpperCase();
  switch (normalized) {
    case "ADMIN":
      return {
        label: "Admin",
        style: {
          backgroundColor: "#fef2f2",
          color: "#991b1b",
          border: "1px solid #fecaca",
        },
      };
    case "TOUR_MANAGER":
      return {
        label: "Quản lý",
        style: {
          backgroundColor: "#f0fdf4",
          color: "#166534",
          border: "1px solid #bbf7d0",
        },
      };
    case "TOUR_GUIDE":
      return {
        label: "HDV",
        style: {
          backgroundColor: "#eff6ff",
          color: "#1d4ed8",
          border: "1px solid #bfdbfe",
        },
      };
    case "CUSTOMER":
    default:
      return {
        label: "Khách hàng",
        style: {
          backgroundColor: "#f8fafc",
          color: "#475569",
          border: "1px solid #e2e8f0",
        },
      };
  }
}

export default function ReviewTableRow({
  review,
  index,
  isProcessing,
  onToggleStatus,
  onDismissReport,
  onDelete,
}: ReviewTableRowProps) {
  const isApproved = review.status === "APPROVED";
  const roleBadge = getRoleBadge(review.userRole);

  return (
    <tr
      style={{
        backgroundColor:
          review.isReported
            ? "rgba(254, 242, 242, 0.5)"
            : review.status === "HIDDEN"
              ? "rgba(241, 245, 249, 0.6)"
              : undefined,
        opacity: review.status === "HIDDEN" && !review.isReported ? 0.85 : 1,
      }}
    >
      <td style={{ fontWeight: 600, color: "#94a3b8", textAlign: "center" }}>#{index}</td>

      <td>
        <div className="review-person review-author" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span
            className="user-initial"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              backgroundColor: review.isReported ? "#ef4444" : "#0d9488",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "13px",
              flexShrink: 0,
            }}
          >
            {getInitials(review.userName)}
          </span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
              <strong
                style={{
                  fontSize: "13px",
                  color: "#0f172a",
                  lineHeight: "1.3",
                }}
              >
                {review.userName || "Khách hàng"}
              </strong>
              <span
                style={{
                  display: "inline-block",
                  padding: "1px 6px",
                  borderRadius: "4px",
                  fontSize: "10px",
                  fontWeight: 700,
                  lineHeight: "14px",
                  whiteSpace: "nowrap",
                  ...roleBadge.style,
                }}
              >
                {roleBadge.label}
              </span>
            </div>
            <small style={{ color: "#64748b", fontSize: "11px", display: "block", marginTop: "2px" }}>
              {formatDate(review.createdAt)}
            </small>
          </div>
        </div>
      </td>

      <td>
        <div
          style={{
            fontWeight: 600,
            color: "#1e293b",
            fontSize: "13px",
            lineHeight: "1.4",
            wordBreak: "break-word",
          }}
        >
          {review.tourTitle || `Tour #${review.tourId}`}
        </div>
      </td>

      <td>
        <div style={{ display: "flex", alignItems: "center", gap: "4px", whiteSpace: "nowrap" }}>
          <span
            className="stars"
            aria-label={`${review.rating} trên 5 sao`}
            style={{ color: "#f59e0b" }}
          >
            {"★".repeat(review.rating)}
            <span style={{ color: "#cbd5e1" }}>
              {"★".repeat(Math.max(0, 5 - review.rating))}
            </span>
          </span>
          <span
            style={{
              fontWeight: 700,
              color: "#d97706",
              fontSize: "12px",
              marginLeft: "4px",
            }}
          >
            {review.rating}.0
          </span>
        </div>
      </td>

      <td
        className="review-content"
        style={{ fontSize: "13px", color: "#334155", wordBreak: "break-word", overflowWrap: "anywhere" }}
      >
        <div style={{ lineHeight: "1.5" }}>“{review.content}”</div>
        {review.isReported && (
          <div
            style={{
              marginTop: "6px",
              padding: "6px 10px",
              borderRadius: "6px",
              backgroundColor: "#fee2e2",
              border: "1px solid #fecaca",
              color: "#991b1b",
              fontSize: "12px",
              display: "flex",
              alignItems: "flex-start",
              gap: "6px",
            }}
          >
            <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: "2px" }} />
            <div>
              <strong>Bị báo cáo:</strong> {review.reportReason || "Không rõ lý do"}
              {review.reportedByName && (
                <span style={{ color: "#7f1d1d", marginLeft: "4px" }}>
                  (bởi {review.reportedByName})
                </span>
              )}
            </div>
          </div>
        )}
      </td>

      <td>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px", whiteSpace: "nowrap", alignItems: "flex-start" }}>
          <span
            className={`admin-status status-${isApproved ? "approved" : "hidden"}`}
            style={{
              display: "inline-block",
              padding: "4px 8px",
              borderRadius: "6px",
              fontSize: "11px",
              fontWeight: 700,
              backgroundColor: isApproved ? "#dcfce7" : "#f1f5f9",
              color: isApproved ? "#15803d" : "#64748b",
            }}
          >
            {isApproved ? "ĐÃ DUYỆT" : "ẨN"}
          </span>
          {review.isReported && (
            <span
              style={{
                display: "inline-block",
                padding: "2px 6px",
                borderRadius: "4px",
                fontSize: "10px",
                fontWeight: 700,
                backgroundColor: "#fee2e2",
                color: "#b91c1c",
              }}
            >
              ⚠️ BỊ BÁO CÁO
            </span>
          )}
        </div>
      </td>

      <td>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "4px",
            flexWrap: "wrap",
          }}
        >
          <Link
            href={`/tours/${review.tourId}#reviews`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm"
            title="Xem chi tiết tour"
            style={{
              padding: "4px 6px",
              display: "inline-flex",
              alignItems: "center",
              color: "#2563eb",
              borderColor: "#bfdbfe",
              flexShrink: 0,
            }}
          >
            <ExternalLink size={13} />
          </Link>

          <button
            type="button"
            className={`btn btn-outline btn-sm ${
              isApproved ? "review-hide-action" : "review-approve-action"
            }`}
            onClick={() => onToggleStatus(review)}
            disabled={isProcessing}
            title={isApproved ? "Ẩn bình luận này" : "Duyệt bình luận này"}
            style={{
              padding: "4px 6px",
              display: "inline-flex",
              alignItems: "center",
              gap: "3px",
              whiteSpace: "nowrap",
              fontSize: "11px",
              flexShrink: 0,
            }}
          >
            {isProcessing ? (
              <Loader2 size={13} className="animate-spin" />
            ) : isApproved ? (
              <>
                <EyeOff size={13} /> Ẩn
              </>
            ) : (
              <>
                <Eye size={13} /> Duyệt
              </>
            )}
          </button>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onDelete(review.id)}
            disabled={isProcessing}
            title="Xóa vĩnh viễn đánh giá"
            style={{
              padding: "4px 6px",
              display: "inline-flex",
              alignItems: "center",
              color: "#ef4444",
              borderColor: "#fecaca",
              flexShrink: 0,
            }}
          >
            <Trash2 size={13} />
          </button>

          {review.isReported && onDismissReport && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onDismissReport(review.id)}
              disabled={isProcessing}
              title="Bác bỏ báo cáo vi phạm (giữ lại đánh giá)"
              style={{
                padding: "3px 6px",
                display: "inline-flex",
                alignItems: "center",
                gap: "3px",
                color: "#059669",
                borderColor: "#a7f3d0",
                backgroundColor: "#ecfdf5",
                whiteSpace: "nowrap",
                fontSize: "10px",
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              <ShieldCheck size={12} />
              <span>Bỏ báo cáo</span>
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
