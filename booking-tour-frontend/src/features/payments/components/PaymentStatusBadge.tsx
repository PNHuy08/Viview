import {
  CheckCircle2,
  Clock,
  RotateCcw,
  Loader2,
  XCircle,
  Timer,
  type LucideIcon,
} from "lucide-react"
import type { PaymentStatus } from "../types/payment"

const STATUS_UI: Record<
  PaymentStatus,
  { label: string; icon: LucideIcon; cls: string; spin?: boolean }
> = {
  PENDING:   { label: "Chờ thanh toán", icon: Clock,        cls: "bg-amber-100 text-amber-700 rounded-full px-3 py-1.5" },
  PAID:      { label: "Đã thanh toán",  icon: CheckCircle2, cls: "text-emerald-700" },
  FAILED:    { label: "Thất bại",       icon: XCircle,      cls: "text-red-600" },
  EXPIRED:   { label: "Hết hạn",        icon: Timer,        cls: "text-gray-500" },
  REFUNDING: { label: "Đang hoàn tiền", icon: Loader2,      cls: "text-blue-600", spin: true },
  REFUNDED:  { label: "Đã hoàn tiền",   icon: RotateCcw,    cls: "text-gray-600" },
}

export default function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const ui = STATUS_UI[status] ?? {
    label: status,
    icon: Clock,
    cls: "text-gray-500",
  }
  const Icon = ui.icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase leading-tight ${ui.cls}`}
    >
      <Icon size={14} className={`shrink-0 ${ui.spin ? "animate-spin" : ""}`} />
      <span className="max-w-[90px] text-center">{ui.label}</span>
    </span>
  )
}