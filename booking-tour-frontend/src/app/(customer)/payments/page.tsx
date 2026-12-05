import { Suspense } from "react";
import PaymentCenter from "@/features/payments/components/PaymentCenter";

export default function PaymentsPage() {
  return <main className="container section"><Suspense fallback={<div className="skeleton">Đang chuẩn bị thanh toán...</div>}><PaymentCenter /></Suspense></main>;
}
