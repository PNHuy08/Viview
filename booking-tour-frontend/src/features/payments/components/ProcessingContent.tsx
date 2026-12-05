"use client"
import { Suspense, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { CheckCircle2 } from "lucide-react"

const DELAY_MS = 2000

function ProcessingContent() {
  const router = useRouter()
  const params = useSearchParams()
  const target = `/payments?${params.toString()}`

  const backToPayments = () => {
    // Báo cho tab payments cũ (nếu còn mở)
    const ch = new BroadcastChannel("payment")
    ch.postMessage({
      type: "PAYMENT_RETURNED",
      paymentId: params.get("paymentId"),
      bookingId: params.get("bookingId"),
    })
    ch.close()

    window.close()
    setTimeout(() => router.replace(target), 300)
  }

  useEffect(() => {
    const t = setTimeout(backToPayments, DELAY_MS)
    return () => clearTimeout(t)
  }, [])

  return (
    <main className="flex min-h-[calc(100vh-72px)] items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-[460px] rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-gray-100">
        <CheckCircle2 size={56} className="mx-auto text-emerald-500" />
        <h1 className="mt-5 text-xl font-bold text-gray-900">Đang Xử Lý Thanh Toán...</h1>
        <p className="mt-2 text-sm leading-6 text-gray-500">
          Hệ thống sẽ đưa bạn về trang thanh toán trong giây lát.
        </p>
        <button
          type="button"
          onClick={backToPayments}
          className="mt-6 h-11 w-full cursor-pointer rounded-lg bg-teal-700 text-sm font-bold text-white transition hover:bg-teal-800"
        >
          Tiếp Tục Ngay
        </button>
      </div>
    </main>
  )
}

export default function PaymentProcessingPage() {
  return (
    <Suspense fallback={null}>
      <ProcessingContent />
    </Suspense>
  )
}