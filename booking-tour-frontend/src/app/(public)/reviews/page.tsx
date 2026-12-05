import ReviewCreateForm from "@/features/reviews/components/ReviewCreateForm";
import ReviewList from "@/features/reviews/components/ReviewList";
import { getTourReviews } from "@/features/reviews/services/reviewServerService";

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<{ tourId?: string; bookingId?: string }> }) {
  const query = await searchParams;
  const tourId = Number(query.tourId);
  const bookingId = query.bookingId ? Number(query.bookingId) : undefined;
  const validTourId = Number.isInteger(tourId) && tourId > 0;
  const reviews = validTourId ? await getTourReviews(tourId) : [];
  const average = reviews.length ? reviews.reduce((sum, item) => sum + (item.rating ?? 0), 0) / reviews.length : 0;

  return (
    <main className="container section">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="m-0 text-3xl font-black text-slate-900">Đánh giá tour</h1><p className="mt-2 text-sm text-slate-500">Xem đánh giá công khai theo Tour ID và gửi review từ booking đã hoàn thành.</p></div>
        {validTourId && <div className="rounded-2xl bg-amber-50 px-5 py-3 text-amber-700"><strong className="text-xl">{average.toFixed(1)}</strong> / 5 · {reviews.length} đánh giá</div>}
      </div>

      <form action="/reviews" className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_auto]">
        <label className="field"><span>Tour ID</span><input className="input" name="tourId" defaultValue={validTourId ? tourId : ""} inputMode="numeric" placeholder="Nhập ID tour" required /></label>
        <button className="btn btn-primary self-end">Xem đánh giá</button>
      </form>

      {validTourId ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <ReviewList reviews={reviews} />
          <ReviewCreateForm tourId={tourId} bookingId={typeof bookingId === "number" && Number.isInteger(bookingId) && bookingId > 0 ? bookingId : undefined} />
        </div>
      ) : <div className="empty">Nhập Tour ID để tải đánh giá từ GET /api/tours/:tourId/reviews.</div>}
    </main>
  );
}
