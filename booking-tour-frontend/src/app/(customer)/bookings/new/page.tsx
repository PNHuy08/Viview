import { Suspense } from "react";
import BookingForm from "@/features/bookings/components/BookingForm";

export default function NewBookingPage() {
  return (
    <main className="container section">
      <Suspense fallback={<div className="skeleton">Đang tải thông tin đặt tour...</div>}>
        <BookingForm />
      </Suspense>
    </main>
  );
}
