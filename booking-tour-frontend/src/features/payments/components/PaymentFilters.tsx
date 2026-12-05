"use client"
import { ChevronDown, RefreshCw } from "lucide-react"
import type { PaymentStatus } from "@/features/payments/types/payment"

const STATUS_OPTIONS: { value: PaymentStatus | ""; label: string }[] = [
  { value: "", label: "Tất Cả Trạng Thái" },
  { value: "PENDING", label: "Chờ thanh toán" },
  { value: "PAID", label: "Đã thanh toán" },
  { value: "FAILED", label: "Thất bại" },
  { value: "EXPIRED", label: "Hết hạn" },
  { value: "REFUNDING", label: "Đang hoàn tiền" },
  { value: "REFUNDED", label: "Đã hoàn tiền" },
]

// value phải khớp đúng dữ liệu cột payment_method trong DB
const METHOD_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "Tất Cả Cổng TT" },
  { value: "STRIPE", label: "Thẻ quốc tế (Stripe)" },
]

// class dùng chung cho select và nút để cao bằng nhau
const CONTROL =
  "h-10 rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-800 " +
  "outline-none transition hover:border-gray-300 " +
  "focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"

interface SelectBoxProps {
  value: string
  label: string
  options: { value: string; label: string }[]
  onChange: (v: string) => void
}

function SelectBox({ value, label, options, onChange }: SelectBoxProps) {
  return (
    <div className="relative max-sm:w-full">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className={`${CONTROL} w-full min-w-[150px] cursor-pointer appearance-none pr-9`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
      />
    </div>
  )
}

interface Props {
  status: PaymentStatus | ""
  method: string
  loading: boolean
  onStatusChange: (v: PaymentStatus | "") => void
  onMethodChange: (v: string) => void
  onRefresh: () => void
}

export default function PaymentFilters({
  status,
  method,
  loading,
  onStatusChange,
  onMethodChange,
  onRefresh,
}: Props) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-3 max-sm:flex-col max-sm:items-stretch">
      <SelectBox
        value={method}
        label="Lọc theo cổng thanh toán"
        options={METHOD_OPTIONS}
        onChange={onMethodChange}
      />

      <SelectBox
        value={status}
        label="Lọc theo trạng thái"
        options={STATUS_OPTIONS}
        onChange={(v) => onStatusChange(v as PaymentStatus | "")}
      />

      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className={`${CONTROL} inline-flex cursor-pointer items-center justify-center gap-2 font-medium disabled:cursor-not-allowed disabled:opacity-60`}
      >
        <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        Làm Mới
      </button>
    </div>
  )
}