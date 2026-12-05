"use client";

import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, MessageSquare } from "lucide-react";
import ManagerPagination from "@/components/shared/ManagerPagination";
import { useManagerReviews } from "../hooks/useManagerReviews";
import ManagerReviewFilterBar from "./ManagerReviewFilterBar";
import ManagerReviewTableRow from "./ManagerReviewTableRow";
import ReportReviewModal from "./ReportReviewModal";

export default function AdminReviewManagement() {
  const {
    reviews,
    totalCount,
    loading,
    actionLoadingId,
    starFilter,
    setStarFilter,
    statusFilter,
    setStatusFilter,
    searchKeyword,
    setSearchKeyword,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    notification,
    reportingReview,
    reportReasonText,
    setReportReasonText,
    isSubmittingReport,
    canViewReviews,
    canModerateReviews,
    canDeleteReviews,
    canReportReviews,
    fetchReviews,
    handleOpenReportModal,
    handleCloseReportModal,
    handleSubmitReport,
    handleToggleStatus,
    handleDelete,
  } = useManagerReviews(5);

  if (!canViewReviews) {
    return (
      <div className="p-8 text-center text-slate-500">
        Bạn không có quyền xem quản lý đánh giá.
      </div>
    );
  }

  return (
    <>
      {notification && (
        <div
          className={`admin-toast-banner ${
            notification.type === "success" ? "toast-success" : "toast-error"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      <div className="admin-page-title-box">
        <h1 className="admin-page-title">Quản Lý Đánh Giá & Bình Luận</h1>

        <div className="admin-breadcrumb">
          <Link href="/manager/tours">Trang chủ</Link>
          <span>/</span>
          <span>Quản lý tour</span>
          <span>/</span>
          <span className="current">Kiểm soát đánh giá</span>
        </div>
      </div>

      <div className="admin-control-card">
        <div className="admin-card-header">
          <div className="admin-card-title-group">
            <div className="flex items-center gap-2">
              <span className="icon-star-badge">⭐</span>
              <h2 className="admin-card-title">
                Kiểm Soát Đánh Giá & Bình Luận Của Khách Hàng
              </h2>
            </div>

            <p className="admin-card-subtitle">
              Theo dõi phản hồi thực tế, đánh giá sao của từng tour và báo cáo
              bình luận vi phạm lên Ban Quản Trị.
            </p>
          </div>

          <ManagerReviewFilterBar
            starFilter={starFilter}
            onStarFilterChange={(val) => {
              setStarFilter(val);
              setCurrentPage(1);
            }}
            statusFilter={statusFilter}
            onStatusFilterChange={(val) => {
              setStatusFilter(val);
              setCurrentPage(1);
            }}
            searchKeyword={searchKeyword}
            onSearchChange={(val) => {
              setSearchKeyword(val);
              setCurrentPage(1);
            }}
            onRefresh={() => void fetchReviews()}
            loading={loading}
          />
        </div>

        <div className="admin-table-container">
          {loading ? (
            <div className="p-12 text-center text-slate-500 flex items-center justify-center gap-2">
              <Loader2 className="animate-spin text-teal-600" size={24} />
              <span>Đang tải danh sách đánh giá từ cơ sở dữ liệu...</span>
            </div>
          ) : reviews.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <MessageSquare className="mx-auto text-slate-300 mb-2" size={36} />
              <p className="font-semibold text-slate-700">
                Không tìm thấy đánh giá nào
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Thử chọn bộ lọc khác hoặc nhấn &quot;Làm Mới&quot; để cập nhật
                lại.
              </p>
            </div>
          ) : (
            <table className="admin-reviews-table" style={{ tableLayout: "fixed", width: "100%", minWidth: "1050px" }}>
              <colgroup>
                <col style={{ width: "55px" }} />
                <col style={{ width: "210px" }} />
                <col style={{ width: "200px" }} />
                <col style={{ width: "115px" }} />
                <col style={{ minWidth: "220px" }} />
                <col style={{ width: "125px" }} />
                <col style={{ width: "180px" }} />
              </colgroup>
              <thead>
                <tr>
                  <th style={{ textAlign: "center" }}>STT</th>
                  <th>Khách Hàng</th>
                  <th>Tour Đánh Giá</th>
                  <th>Đánh Giá</th>
                  <th>Nội Dung Bình Luận</th>
                  <th>Trạng Thái</th>
                  <th style={{ textAlign: "center" }}>Thao Tác</th>
                </tr>
              </thead>

              <tbody>
                {reviews.map((review, index) => (
                  <ManagerReviewTableRow
                    key={review.id}
                    review={review}
                    index={(currentPage - 1) * pageSize + index + 1}
                    isProcessing={actionLoadingId === review.id}
                    canReportReviews={canReportReviews}
                    canModerateReviews={canModerateReviews}
                    canDeleteReviews={canDeleteReviews}
                    onOpenReportModal={handleOpenReportModal}
                    onToggleStatus={(r) => void handleToggleStatus(r)}
                    onDelete={(id) => void handleDelete(id)}
                  />
                ))}
              </tbody>
            </table>
          )}
        </div>

        {totalCount > 0 && (
          <div style={{ marginTop: "16px" }}>
            <ManagerPagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalCount}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCurrentPage(1);
              }}
              pageSizeOptions={[5, 10, 20]}
            />
          </div>
        )}
      </div>

      <ReportReviewModal
        review={reportingReview}
        reportReasonText={reportReasonText}
        onReasonChange={setReportReasonText}
        isSubmitting={isSubmittingReport}
        onClose={handleCloseReportModal}
        onSubmit={(e) => void handleSubmitReport(e)}
      />
    </>
  );
}