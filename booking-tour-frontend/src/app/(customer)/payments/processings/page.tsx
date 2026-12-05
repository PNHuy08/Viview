import { Suspense } from "react";
import PaymentCenter from "@/features/payments/components/PaymentCenter";
import PaymentProcessingPage from "@/features/payments/components/ProcessingContent";

export default function PaymentsProcessingPage() {
  return <main className="container section"><Suspense fallback={<div className="skeleton">Đang chuẩn bị thanh toán...</div>}><PaymentProcessingPage /></Suspense></main>;
}
