import Link from "next/link";
import { CalendarDays, UsersRound } from "lucide-react";
import { getDepartures, getTour } from "@/features/tours/services/tourService";

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("vi-VN");
}

export default async function DeparturesPage({ searchParams }: { searchParams: Promise<{ tourId?: string }> }) {
  const query = await searchParams;
  const tourId = Number(query.tourId);
  const validTourId = Number.isInteger(tourId) && tourId > 0;
  const [tour, departures] = validTourId
    ? await Promise.all([getTour(tourId), getDepartures(tourId)])
    : [null, []];

  return (
    <main className="container section">
      <div className="mb-6">
        <h1 className="m-0 text-3xl font-black text-slate-900">Lịch khởi hành</h1>
        <p className="mt-2 text-sm text-slate-500">Tra cứu các departure đã công bố của một tour.</p>
      </div>
      <form action="/departures" className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_auto]">
        <label className="field"><span>Tour ID</span><input className="input" name="tourId" defaultValue={validTourId ? tourId : ""} inputMode="numeric" placeholder="Ví dụ: 1" required /></label>
        <button className="btn btn-primary self-end">Tra cứu</button>
      </form>

      {tour ? (
        <section>
          {tour.status === "INACTIVE" && (
            <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">
              Tour đã tạm dừng — chỉ còn các chuyến khởi hành hiện có.
            </p>
          )}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div><span className="text-xs font-bold uppercase tracking-wide text-teal-700">Tour #{tour.id}</span><h2 className="mt-1 text-2xl font-black text-slate-900">{tour.title}</h2></div>
            <Link href={`/tours/${tour.id}`} className="btn btn-outline">Xem chi tiết tour</Link>
          </div>
          {departures.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {departures.map((departure) => (
                <article key={departure.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-4"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal-50 text-teal-700"><CalendarDays size={20}/></span><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">{departure.status ?? "OPEN"}</span></div>
                  <h3 className="mt-4 text-lg font-black text-slate-900">{formatDate(departure.startAt)}</h3>
                  <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-500"><span className="flex items-center gap-1"><UsersRound size={15}/> Capacity {departure.capacity ?? "-"}</span></div>
                  <Link href={`/tours/${tour.id}`} className="btn btn-primary mt-5 w-full">Chọn tour này</Link>
                </article>
              ))}
            </div>
          ) : <div className="empty">Tour này chưa có lịch khởi hành.</div>}
        </section>
      ) : <div className="empty">Nhập Tour ID để tải dữ liệu từ GET /api/tours/:tourId/departures.</div>}
    </main>
  );
}
