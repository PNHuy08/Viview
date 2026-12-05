import { Loader2, RotateCcw } from "lucide-react"
import type { PaymentStatus } from "../types/payment"

interface Props {
  status: PaymentStatus
  busy: boolean // đang gọi API refund cho dòng này
  onRefund: () => void
}

export default function PaymentActions({ status, busy, onRefund }: Props) {
  const canRefund = status === "PAID"
  const disabled = !canRefund || busy

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={disabled}
        onClick={onRefund}
        aria-label="Hoàn tiền"
        title={
          busy
            ? "Đang hoàn tiền..."
            : canRefund
            ? "Hoàn tiền"
            : "Chỉ hoàn tiền được giao dịch đã thanh toán"
        }
        className={
          "inline-flex h-9 w-9 items-center justify-center rounded-lg border transition " +
          (disabled
            ? "cursor-not-allowed border-gray-200 bg-gray-50 text-gray-300 opacity-50"
            : "cursor-pointer border-teal-700 bg-white text-teal-700 hover:bg-teal-700 hover:text-white")
        }
      >
        {busy ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <RotateCcw size={16} />
        )}
      </button>
    </div>
  )
}