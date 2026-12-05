import { CreditCard } from "lucide-react"
import { formatDateTime, formatMoney, methodLabel } from "@/lib/utils/money"
import PaymentActions from "./PaymentActions"
import PaymentStatusBadge from "./PaymentStatusBadge"
import type { PaymentAdminRow } from "../types/payment"
import CopyableCode from "./CopyableCode"

interface Props {
  index: number // STT
  row: PaymentAdminRow
  busy: boolean
  onRefund: (paymentId: number) => void
}

export default function PaymentTableRow({ index, row, busy, onRefund }: Props) {
  return (
    <tr>
      {/* STT */}
      <td className="align-middle">
        <span className="font-medium text-gray-400">#{index}</span>
      </td>

      {/* Mã giao dịch: id Stripe rất dài nên cắt ngắn, rê chuột để xem đầy đủ */}
      <td className="align-middle">
  <CopyableCode
    value={row.transactionCode}
    className="font-mono text-[13px] font-bold text-teal-700"
  />
  <div className="mt-0.5 text-xs text-gray-400">
    {formatDateTime(row.createdAt)}
  </div>
</td>

      {/* Mã đơn */}
      <td className="align-middle">
        <span className="font-mono text-[13px] font-bold text-gray-800">
          BK-{row.bookingId}
        </span>
      </td>

      {/* Khách hàng & tour */}
      <td className="align-middle">
        <div className="font-semibold text-gray-900">{row.customerName}</div>
        <div
          title={row.tourName}
          className="mt-0.5 max-w-[320px] truncate text-xs text-gray-400"
        >
          {row.tourName}
        </div>
      </td>

      {/* Số tiền */}
      <td className="align-middle">
        <span className="whitespace-nowrap font-bold text-teal-700">
          {formatMoney(row.amount)}
        </span>
      </td>

      {/* Phương thức */}
      <td className="align-middle">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <CreditCard size={16} className="shrink-0 text-gray-500" />
          <span>{methodLabel(row.method)}</span>
        </div>
      </td>

      {/* Trạng thái */}
      <td className="align-middle">
        <PaymentStatusBadge status={row.status} />
      </td>

      {/* Thao tác */}
      <td className="align-middle">
        <PaymentActions
          status={row.status}
          busy={busy}
          onRefund={() => onRefund(row.paymentId)}
        />
      </td>
    </tr>
  )
}