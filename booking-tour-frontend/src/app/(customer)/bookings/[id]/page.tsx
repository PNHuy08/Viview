import { notFound } from "next/navigation";
import BookingDetail from "@/features/bookings/components/BookingDetail";

export default async function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const bookingId = Number(id);
  if (!Number.isInteger(bookingId) || bookingId <= 0) notFound();
  return <main className="container section"><BookingDetail bookingId={bookingId} /></main>;
}
