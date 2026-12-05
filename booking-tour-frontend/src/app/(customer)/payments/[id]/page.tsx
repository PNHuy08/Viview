import { notFound } from "next/navigation";
import PaymentDetail from "@/features/payments/components/PaymentDetail";

export default async function PaymentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const paymentId = Number(id);
  if (!Number.isInteger(paymentId) || paymentId <= 0) notFound();
  return <main className="container section"><PaymentDetail paymentId={paymentId} /></main>;
}
