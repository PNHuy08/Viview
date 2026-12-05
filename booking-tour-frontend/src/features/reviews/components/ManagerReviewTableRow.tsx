"use client";

import Link from "next/link";
import { AlertTriangle, ExternalLink, Eye, EyeOff, Flag, Loader2, Star, Trash2 } from "lucide-react";
import type { Review } from "../types/review";

interface ManagerReviewTableRowProps {
  review: Review;
  index: number;
  isProcessing: boolean;
  canReportReviews: boolean;
  canModerateReviews: boolean;
  canDeleteReviews: boolean;
  onOpenReportModal: (review: Review) => void;
  onToggleStatus: (review: Review) => void;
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

function getAvatarBg(name?: string) {
  const colors = [
    "bg-indigo-600",
    "bg-amber-600",
    "bg-teal-600",
    "bg-sky-600",
    "bg-emerald-600",
    "bg-rose-600",
    "bg-purple-600",
  ];

  if (!name) return colors[0];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return colors[Math.abs(hash) % colors.length];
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

export default function ManagerReviewTableRow({
  review,
  index,
  isProcessing,
  canReportReviews,
  canModerateReviews,
  canDeleteReviews,
  onOpenReportModal,
  onToggleStatus,
  onDelete,
}: ManagerReviewTableRowProps) {
  const roleBadge = getRoleBadge(review.userRole);

  return (
    <tr
      className={
        review.status === "HIDDEN"
          ? "row-muted"
          : review.isReported
            ? "bg-rose-50/50"
            : ""
      }
    >
      <td className="font-bold text-slate-400 text-center">#{index}</td>

      <td>
        <div className="flex items-center gap-3">
          <div
            className={`table-user-avatar ${
              review.isReported ? "bg-rose-600" : getAvatarBg(review.userName)
            }`}
          >
            {getInitials(review.userName)}
          </div>

          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
              <span className="table-user-name font-bold text-slate-900 text-sm">
                {review.userName ?? "Khách hàng"}
              </span>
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

            <div className="table-user-date text-xs text-slate-400" style={{ marginTop: "2px" }}>
              {formatDate(review.createdAt)}
            </div>
          </div>
        </div>
      </td>

      <td>
        <span className="table-tour-title font-semibold text-slate-800">
          {review.tourTitle ?? `Tour #${review.tourId}`}
        </span>
      </td>

      <td>
        <div className="table-rating-cell flex items-center gap-1.5">
          <div className="flex gap-0.5 text-amber-400">
            {[...Array(5)].map((_, idx) => (
              <Star
                key={idx}
                size={14}
                className={
                  idx < review.rating
                    ? "fill-amber-400 text-amber-400"
                    : "fill-slate-200 text-slate-200"
                }
              />
            ))}
          </div>

          <span className="font-bold text-amber-600 text-sm">
            {review.rating.toFixed(1)}
          </span>
        </div>
      </td>

      <td>
        <p className="table-comment-text text-sm text-slate-600 line-clamp-3">
          {review.content}
        </p>
        {review.isReported && (
          <div
            style={{
              marginTop: "6px",
              padding: "4px 8px",
              borderRadius: "4px",
              backgroundColor: "#fee2e2",
              border: "1px solid #fecaca",
              color: "#991b1b",
              fontSize: "12px",
              display: "flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <AlertTriangle size={13} />
            <span>
              <strong>Đã báo cáo:</strong>{" "}
              {review.reportReason || "Chờ xử lý"}
            </span>
          </div>
        )}
      </td>

      <td>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <span
            className={`status-badge ${
              review.status === "APPROVED"
                ? "badge-approved"
                : review.status === "HIDDEN"
                  ? "badge-hidden"
                  : "badge-pending"
            }`}
          >
            {review.status === "APPROVED"
              ? "ĐÃ DUYỆT"
              : review.status === "HIDDEN"
                ? "ẨN"
                : "CHỜ DUYỆT"}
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
              ⚠️ CHỜ XỬ LÝ
            </span>
          )}
        </div>
      </td>

      <td>
        <div className="table-actions-cell flex items-center justify-center gap-2">
          <Link
            href={`/tours/${review.tourId}#reviews`}
            target="_blank"
            rel="noopener noreferrer"
            className="action-btn btn-reply"
            title="Xem tour & Phản hồi bình luận này"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "32px",
              height: "32px",
              borderRadius: "8px",
              backgroundColor: "#eff6ff",
              color: "#2563eb",
              border: "1px solid #bfdbfe",
              transition: "all 0.2s",
            }}
          >
            <ExternalLink size={15} />
          </Link>

          {canReportReviews && !review.isReported && (
            <button
              type="button"
              className="action-btn"
              title="Báo cáo bình luận vi phạm cho Admin"
              disabled={isProcessing}
              onClick={() => onOpenReportModal(review)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                backgroundColor: "#fef2f2",
                color: "#dc2626",
                border: "1px solid #fecaca",
                transition: "all 0.2s",
              }}
            >
              <Flag size={15} />
            </button>
          )}

          {canModerateReviews && (
            <button
              type="button"
              className={`action-btn ${
                review.status === "APPROVED" ? "btn-hide" : "btn-show"
              }`}
              title={
                review.status === "APPROVED"
                  ? "Ẩn bình luận này"
                  : "Hiển thị bình luận này"
              }
              disabled={isProcessing}
              onClick={() => onToggleStatus(review)}
            >
              {isProcessing ? (
                <Loader2 size={15} className="animate-spin" />
              ) : review.status === "APPROVED" ? (
                <Eye size={15} />
              ) : (
                <EyeOff size={15} />
              )}
            </button>
          )}

          {canDeleteReviews && (
            <button
              type="button"
              className="action-btn btn-delete"
              title="Xóa bình luận"
              disabled={isProcessing}
              onClick={() => onDelete(review.id)}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
