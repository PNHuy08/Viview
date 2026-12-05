"use client"
import { useCallback, useEffect, useState } from "react"
import { CreditCard } from "lucide-react"
import { AdminCard, AdminPageHeader } from "./AdminShell"
import { paymentService } from "@/features/payments/services/paymentService" // sửa đúng đường dẫn file service của bạn
import type { PaymentAdminRow, PaymentStatus } from "@/features/payments/types/payment"
import PaymentTableRow from "@/features/payments/components/PaymentTableRow"
import PaymentFilters from "@/features/payments/components/PaymentFilters"

const PAGE_SIZE = 20

export default function AdminPayments() {
  const [rows, setRows] = useState<PaymentAdminRow[]>([])
  // ... các state khác giữ nguyên
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refundingId, setRefundingId] = useState<number | null>(null)

const [status, setStatus] = useState<PaymentStatus | "">("")
const [method, setMethod] = useState("")

// Đổi bộ lọc thì về trang đầu, tránh đang ở trang 3 mà kết quả lọc chỉ có 1 trang
const handleStatusChange = (v: PaymentStatus | "") => {
  setStatus(v)
  setPage(0)
}
const handleMethodChange = (v: string) => {
  setMethod(v)
  setPage(0)
}

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
   const data = await paymentService.adminList({ status, method, page, size: PAGE_SIZE })
      setRows(data.content)
      setTotalPages(data.totalPages)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Có lỗi xảy ra")
    } finally {
      setLoading(false)
    }
  }, [status, method, page])

  useEffect(() => {
    load()
  }, [load])

  const handleRefund = async (paymentId: number) => {
    if (!window.confirm("Xác nhận hoàn tiền giao dịch này?")) return
    setRefundingId(paymentId)
    try {
      await paymentService.refund(paymentId)
      await load()
    } catch (e) {
      alert(e instanceof Error ? e.message : "Hoàn tiền thất bại")
    } finally {
      setRefundingId(null)
    }
  }

  return (
    <main className="admindek-content">
      <AdminPageHeader
        title="Theo Dõi Trạng Thái Thanh Toán"
        breadcrumb="Thanh toán đơn tour"
      />
      <AdminCard
        title="Theo Dõi Trạng Thái Thanh Toán Của Khách Hàng"
        description="Kiểm tra giao dịch thanh toán qua VNPay, Chuyển khoản QR, Ví điện tử, Thẻ tín dụng và Tiền mặt."
        icon={<CreditCard />}
      >
           <div className="mb-4 lg:relative lg:z-10 lg:mb-0 lg:h-0">
    <div className="lg:absolute lg:right-0 lg:-top-[62px]">
      <PaymentFilters
        status={status}
        method={method}
        loading={loading}
        onStatusChange={handleStatusChange}
        onMethodChange={handleMethodChange}
        onRefresh={load}
      />
    </div>
  </div>
        <div className="admindek-table-responsive">
          <table className="admindek-table categories-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Mã Giao Dịch</th>
                <th>Mã Đơn</th>
                <th>Khách Hàng & Tour</th>
                <th>Số Tiền</th>
                <th>Phương Thức</th>
                <th>Trạng Thái</th>
                <th>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={8}>Đang tải...</td></tr>
              )}
              {!loading && error && (
                <tr><td colSpan={8}>{error}</td></tr>
              )}
              {!loading && !error && rows.length === 0 && (
                <tr><td colSpan={8}>Chưa có giao dịch nào</td></tr>
              )}
              {!loading &&
                !error &&
                rows.map((row, i) => (
                  <PaymentTableRow
                    key={row.paymentId}
                    index={page * PAGE_SIZE + i + 1}
                    row={row}
                    busy={refundingId === row.paymentId}
                    onRefund={handleRefund}
                  />
                ))}
            </tbody>
          </table>
        </div>

        {/* Phân trang: làm sau, đã có sẵn page / setPage / totalPages */}
      </AdminCard>
    </main>
  )
}