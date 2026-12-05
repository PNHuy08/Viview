import { ApiError } from "@/types/api";

/** Shown when a departure is created for a tour that is not ACTIVE ("Đang mở bán"). */
export const TOUR_NOT_ACTIVE_MESSAGE = "Chỉ được đặt chuyến đi với tour Đang mở bán";

/** New departures can only be created for ACTIVE tours; existing departures of a paused tour are kept. */
export function canCreateDepartureFor(tour?: { status?: string } | null) {
  return tour?.status === "ACTIVE";
}

/**
 * Client-side version of the backend length rule, for "YYYY-MM-DD" dates: the end date must be exactly
 * start + (durationDays - 1) days. Returns the message to show, or null when the dates are fine or incomplete.
 */
export function departureLengthError(startDate: string, endDate: string, durationDays?: number) {
  if (!startDate || !endDate || !durationDays) return null;
  const toDay = (d: string) => Date.parse(`${d.slice(0, 10)}T00:00:00Z`);
  const start = toDay(startDate);
  const end = toDay(endDate);
  if (Number.isNaN(start) || Number.isNaN(end)) return null;
  const days = Math.round((end - start) / 86400000);
  return days === durationDays - 1 ? null : departureDurationMessage(durationDays);
}

/** Shown when a client tries to change the duration of an existing tour (the backend answers TOUR_DURATION_LOCKED). */
export const TOUR_DURATION_LOCKED_MESSAGE =
  "Không thể thay đổi số ngày của tour. Hãy tạo tour mới với số ngày mong muốn.";

/** Backend departure length rule: the departure must last exactly the tour's number of days. */
export function departureDurationMessage(durationDays?: number) {
  return durationDays
    ? `Chuyến đi phải kéo dài đúng ${durationDays} ngày theo số ngày của tour.`
    : "Chuyến đi phải kéo dài đúng số ngày của tour.";
}

/**
 * Backend codes get the same Vietnamese text as the client-side checks:
 * TOUR_NOT_ACTIVE (409) and DEPARTURE_DURATION_MISMATCH (409, needs the tour's duration for the number of days).
 */
export function departureErrorMessage(err: unknown, fallback: string, tourDurationDays?: number) {
  if (err instanceof ApiError && err.code === "TOUR_NOT_ACTIVE") return TOUR_NOT_ACTIVE_MESSAGE;
  if (err instanceof ApiError && err.code === "DEPARTURE_DURATION_MISMATCH") {
    return departureDurationMessage(tourDurationDays);
  }
  return (err as Error)?.message || fallback;
}

/** Error text for saving a tour (TOUR_DURATION_LOCKED is only reachable by non-UI clients). */
export function tourErrorMessage(err: unknown, fallback: string) {
  if (err instanceof ApiError && err.code === "TOUR_DURATION_LOCKED") return TOUR_DURATION_LOCKED_MESSAGE;
  return (err as Error)?.message || fallback;
}
