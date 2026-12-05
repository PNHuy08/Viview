import type { TourCard, Departure } from "@/features/tours/types/tour";

export interface DepartureMeta {
  code?: string;
  price?: number;
  availableSeats?: number;
  tourGuideId?: number;
  pickupNote?: string;
}

export interface DepartureRow {
  tour: TourCard;
  departure: Departure;
  code: string;
  price?: number;
  availableSeats: number;
  tourGuideId?: number;
  tourGuideName?: string;
  pickupNote?: string;
}

export function getStoredMeta(depId: number): DepartureMeta | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`dep_meta_${depId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveStoredMeta(depId: number, meta: DepartureMeta) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`dep_meta_${depId}`, JSON.stringify(meta));
  } catch {
    // ignore
  }
}

export function toLocalDateString(isoString?: string): string {
  if (!isoString) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const y = tomorrow.getFullYear();
    const m = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const d = String(tomorrow.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  const match = isoString.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${match[1]}-${match[2]}-${match[3]}`;
  }
  const d = new Date(isoString);
  if (isNaN(d.getTime())) {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function toLocalTimeString(isoString?: string): string {
  if (!isoString) return "08:00";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return "08:00";
  const hours = String(d.getHours()).padStart(2, "0");
  const mins = String(d.getMinutes()).padStart(2, "0");
  return `${hours}:${mins}`;
}

/** Departure dates are Vietnam dates, so the time is read as +07:00 whatever the browser's timezone is. */
export const DEPARTURE_UTC_OFFSET = "+07:00";

export function combineDateTimeToIso(dateStr: string, timeStr: string = "08:00"): string {
  const [hours, mins] = (timeStr || "08:00").split(":").map(Number);
  const hh = String(hours || 0).padStart(2, "0");
  const mm = String(mins || 0).padStart(2, "0");
  return new Date(`${dateStr}T${hh}:${mm}:00${DEPARTURE_UTC_OFFSET}`).toISOString();
}

export function calculateEndDate(startDateStr: string, durationDays: number): string {
  if (!startDateStr) return startDateStr;
  const match = startDateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  let date: Date;
  if (match) {
    date = new Date(parseInt(match[1], 10), parseInt(match[2], 10) - 1, parseInt(match[3], 10));
  } else {
    date = new Date(startDateStr);
  }
  if (isNaN(date.getTime())) return startDateStr;
  const daysToAdd = Math.max(0, (durationDays || 1) - 1);
  date.setDate(date.getDate() + daysToAdd);
  const resY = date.getFullYear();
  const resM = String(date.getMonth() + 1).padStart(2, "0");
  const resD = String(date.getDate()).padStart(2, "0");
  return `${resY}-${resM}-${resD}`;
}

export function generateDefaultCode(tourCode: string = "TOUR", dateStr: string = ""): string {
  let dateSuffix = "01";
  if (dateStr) {
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      dateSuffix = `${parts[2]}${parts[1]}`;
    }
  }
  const cleanCode = (tourCode || "TOUR").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
  return `DEP-${cleanCode}-${dateSuffix}`;
}
