"use client";

import { AlertCircle, CheckCircle2, Loader2, StarHalf } from "lucide-react";
import ManagerPagination from "@/components/shared/ManagerPagination";
import { useAdminReviews } from "../hooks/useAdminReviews";
import { AdminCard, AdminPageHeader } from "./AdminShell";
import ReviewFilterToolbar from "./reviews/ReviewFilterToolbar";
import ReviewTableRow from "./reviews/ReviewTableRow";

export default function AdminReviews() {
  const {
    reviews,
    totalCount,
    loading,
    actionLoadingId,
    starFilter,
    setStarFilter,
    statusFilter,
    setStatusFilter,
    reportedFilter,
    setReportedFilter,
    searchKeyword,
    setSearchKeyword,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    notification,
    fetchReviews,
    handleToggleStatus,
    handleDismissReport,
    handleDelete,
  } = useAdminReviews(10);

  return (
    <main className="admindek-content">
      {notification && (
        <div
          className={`admin-toast-banner ${
            notification.type === "success" ? "toast-success" : "toast-error"
          }`}
          style={{
            position: "fixed",
            top: "24px",
            right: "24px",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "12px 18px",
            borderRadius: "10px",
            boxShadow: "0 10px 25px -5px rgba(0,0,0,0.15)",
            backgroundColor:
              notification.type === "success" ? "#ecfdf5" : "#fef2f2",
            color: notification.type === "success" ? "#065f46" : "#991b1b",
            border: `1px solid ${
              notification.type === "success" ? "#a7f3d0" : "#fecaca"
            }`,
            fontWeight: 500,
            fontSize: "14px",
          }}
        >
          {notification.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      <AdminPageHeader
        title="Kiểm Duyệt Đánh Giá Khách Hàng"
        breadcrumb="Đánh giá & Reviews"
      />

      <AdminCard
        title="Nhận Xét & Đánh Giá Gần Đây Của Du Khách"
        description="Phê duyệt hoặc ẩn các đánh giá không phù hợp trước khi hiển thị công khai trên toàn hệ thống."
        icon={<StarHalf size={19} />}
      >
        <ReviewFilterToolbar
          searchKeyword={searchKeyword}
          onSearchChange={(value) => {
            setSearchKeyword(value);
            setCurrentPage(1);
          }}
          statusFilter={statusFilter}
          onStatusChange={(value) => {
            setStatusFilter(value);
            setCurrentPage(1);
          }}
          reportedFilter={reportedFilter}
          onReportedChange={(value) => {
            setReportedFilter(value);
            setCurrentPage(1);
          }}
          starFilter={starFilter}
          onStarChange={(value) => {
            setStarFilter(value);
            setCurrentPage(1);
          }}
          onRefresh={() => void fetchReviews()}
          loading={loading}
          totalCount={totalCount}
        />

        <div className="admindek-table-responsive">
          <table className="admindek-table reviews-table" style={{ tableLayout: "fixed", width: "100%" }}>
            <colgroup>
              <col style={{ width: "45px" }} />
              <col style={{ width: "185px" }} />
              <col style={{ width: "180px" }} />
              <col style={{ width: "105px" }} />
              <col />
              <col style={{ width: "110px" }} />
              <col style={{ width: "130px" }} />
            </colgroup>
            <thead>
              <tr>
                <th style={{ textAlign: "center" }}>STT</th>
                <th>Khách Hàng & Ngày</th>
                <th>Tour Đánh Giá</th>
                <th>Số Sao</th>
                <th>Nội Dung Nhận Xét</th>
                <th>Trạng Thái</th>
                <th style={{ textAlign: "center" }}>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{ textAlign: "center", padding: "40px 0" }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: "8px",
                        color: "#64748b",
                      }}
                    >
                      <Loader2
                        className="animate-spin text-teal-600"
                        size={20}
                      />
                      <span>
                        Đang tải danh sách đánh giá từ cơ sở dữ liệu...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : reviews.length ? (
                reviews.map((review, idx) => (
                  <ReviewTableRow
                    key={review.id}
                    review={review}
                    index={(currentPage - 1) * pageSize + idx + 1}
                    isProcessing={actionLoadingId === review.id}
                    onToggleStatus={(r) => void handleToggleStatus(r)}
                    onDismissReport={(id) => void handleDismissReport(id)}
                    onDelete={(id) => void handleDelete(id)}
                  />
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="reviews-empty"
                    style={{
                      textAlign: "center",
                      padding: "32px 0",
                      color: "#64748b",
                    }}
                  >
                    Không tìm thấy đánh giá nào phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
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
      </AdminCard>
    </main>
  );
}
