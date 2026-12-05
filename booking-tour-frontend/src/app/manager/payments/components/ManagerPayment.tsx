"use client"

import { useCallback, useEffect, useState } from "react"
import {
  BadgeDollarSign,
  Bell,
  CheckCircle2,
  CreditCard,
  History,
  Receipt,
  TrendingUp,
} from "lucide-react"

import type { PaymentAdminRow, PaymentCountResponse, PaymentStatus } from "@/features/payments/types/payment"
import { paymentService } from "@/features/payments/services/paymentService"
import { AdminCard, AdminPageHeader } from "@/features/admin/components/AdminShell"
import PaymentFilters from "@/features/payments/components/PaymentFilters"
import Row from "./Row"
import StatCard from "./StatCard"
import { ManagerPageHeader } from "./Shell"
import { formatMoney } from "@/lib/utils/money"

const PAGE_SIZE = 20

export default function ManagerPayment() {
  const [rows, setRows] = useState<PaymentAdminRow[]>([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
    const [balance,setBalance] = useState(0);
  const [status, setStatus] = useState<PaymentStatus | "">("")
  const [method, setMethod] = useState("")
  const [count,setCount] = useState<PaymentCountResponse>();
const [pending,setPending] = useState<number>(0)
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
    const balance = await paymentService.getBalance();
    const vnd = balance ? Math.round((balance.available / 100) * 25000) : 0
    const count = await paymentService.getPaymentCount();
    const pendingPayment = await paymentService.getPendingCount();
    setPending(pendingPayment);
    console.log(pendingPayment)
    setCount(count);
    setBalance(vnd)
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



  return (
    <main className="admindek-content">
      <ManagerPageHeader
       title="Theo Dõi Trạng Thái Thanh Toán"
        breadcrumb="Thanh toán đơn tour"
      />

 <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <StatCard
            theme="blue"
            label="Tổng doanh thu đã thu"
            value={formatMoney(balance)}
            icon={<BadgeDollarSign size={28} />}
            footerIcon={<CheckCircle2 size={14} />}
            footer="100% đối soát khớp lệnh"
          />
          <StatCard
            theme="green"
            label="Giao dịch thành công"
            value={` ${count?.paid}/ ${count?.total} Giao Dịch`}
            icon={<Receipt size={28} />}
            footerIcon={<TrendingUp size={14} />}
            footer="Tỷ lệ hoàn tất 96.5%"
          />
          <StatCard
            theme="orange"
            label="Cần xử lý xác nhận"
            value={ `${pending} Chờ Duyệt`}
            icon={<History size={28} />}
            footerIcon={<Bell size={14} />}
            footer="Đơn thanh toán qua MoMo/Chuyển khoản"
          />
        </div>

        {/* Bộ lọc: nằm dưới thống kê, căn phải */}
        <div className="mb-4 flex justify-end">
          <PaymentFilters
            status={status}
            method={method}
            loading={loading}
            onStatusChange={handleStatusChange}
            onMethodChange={handleMethodChange}
            onRefresh={load}
          />
        </div>

        {/* Bảng giao dịch */}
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
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7}>Đang tải...</td>
                </tr>
              )}
              {!loading && error && (
                <tr>
                  <td colSpan={7}>{error}</td>
                </tr>
              )}
              {!loading && !error && rows.length === 0 && (
                <tr>
                  <td colSpan={7}>Chưa có giao dịch nào</td>
                </tr>
              )}
              {!loading &&
                !error &&
                rows.map((row, i) => (
                  <Row
                    key={row.paymentId}
                    index={page * PAGE_SIZE + i + 1}
                    row={row}
                  />
                ))}
            </tbody>
          </table>
        </div>

        {/* Phân trang: làm sau, đã có sẵn page / setPage / totalPages */}
      {/* </AdminCard> */}
    </main>
  )
}