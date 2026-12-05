import type { Season } from "../types/tour";

export const PRESET_IMAGES = [
  {
    label: "Biển Đảo",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Núi Rừng",
    url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Di Sản",
    url: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Đô Thị",
    url: "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Cầu Vàng",
    url: "https://images.unsplash.com/photo-1750511232590-b76e256b006f?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Sa Pa Săn Mây",
    url: "https://images.unsplash.com/photo-1741319262968-442c9efd49c7?auto=format&fit=crop&w=1200&q=80",
  },
];

export const WEEKDAYS = [
  { key: "T2", label: "T2", full: "Thứ 2", dayIndex: 1 },
  { key: "T3", label: "T3", full: "Thứ 3", dayIndex: 2 },
  { key: "T4", label: "T4", full: "Thứ 4", dayIndex: 3 },
  { key: "T5", label: "T5", full: "Thứ 5", dayIndex: 4 },
  { key: "T6", label: "T6", full: "Thứ 6", dayIndex: 5 },
  { key: "T7", label: "T7", full: "Thứ 7", dayIndex: 6 },
  { key: "CN", label: "CN", full: "Chủ Nhật", dayIndex: 0 },
];

export function getValidDateForSeason(season?: Season): string {
  const today = new Date();
  const curYear = today.getFullYear();
  const curMonth = today.getMonth() + 1; // 1-12

  if (!season) {
    const day = today.getDay();
    const diff = (5 - day + 7) % 7;
    const target = new Date(today);
    target.setDate(today.getDate() + (diff === 0 ? 7 : diff));
    const y = target.getFullYear();
    const m = String(target.getMonth() + 1).padStart(2, "0");
    const d = String(target.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  const sMonth = season.startMonth;
  const eMonth = season.endMonth;
  const sDay = season.startDay || 1;
  const eDay = season.endDay || 31;

  const isInsideThisYear = curMonth >= sMonth && curMonth <= eMonth;

  let targetYear = curYear;
  let targetMonth = sMonth;
  let targetDay = Math.max(1, sDay);

  if (isInsideThisYear) {
    const nextFri = new Date(today);
    const day = today.getDay();
    const diff = (5 - day + 7) % 7;
    nextFri.setDate(today.getDate() + (diff === 0 ? 7 : diff));
    const nfMonth = nextFri.getMonth() + 1;
    const nfDay = nextFri.getDate();

    if (nfMonth < eMonth || (nfMonth === eMonth && nfDay <= eDay)) {
      const y = nextFri.getFullYear();
      const m = String(nfMonth).padStart(2, "0");
      const d = String(nfDay).padStart(2, "0");
      return `${y}-${m}-${d}`;
    }
  }

  if (curMonth > eMonth) {
    targetYear = curYear + 1;
  } else {
    targetYear = curYear;
  }

  const mStr = String(targetMonth).padStart(2, "0");
  const dStr = String(targetDay).padStart(2, "0");
  const baseDate = new Date(targetYear, targetMonth - 1, targetDay);

  const day = baseDate.getDay();
  const diff = (5 - day + 7) % 7;
  const firstFri = new Date(baseDate);
  firstFri.setDate(baseDate.getDate() + diff);

  const friM = firstFri.getMonth() + 1;
  const friD = firstFri.getDate();
  if (friM >= sMonth && (friM < eMonth || (friM === eMonth && friD <= eDay))) {
    const y = firstFri.getFullYear();
    const m = String(friM).padStart(2, "0");
    const d = String(friD).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  return `${targetYear}-${mStr}-${dStr}`;
}

export function formatDateVN(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return "";
  const dd = String(d).padStart(2, "0");
  const mm = String(m).padStart(2, "0");
  return `${dd}/${mm}/${y}`;
}

export function calculateEndDateStr(startDateStr: string, durationDays: number): string {
  if (!startDateStr) return "";
  const [y, m, d] = startDateStr.split("-").map(Number);
  if (!y || !m || !d) return "";
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + Math.max(0, durationDays - 1));
  const resY = date.getFullYear();
  const resM = String(date.getMonth() + 1).padStart(2, "0");
  const resD = String(date.getDate()).padStart(2, "0");
  return `${resY}-${resM}-${resD}`;
}

export function getSeasonEndDateStr(startDateStr: string, season?: Season): string {
  if (!startDateStr) return "";
  const [y, m, d] = startDateStr.split("-").map(Number);
  if (!y || !m || !d) return "";
  if (!season || season.id === 5) {
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + 30);
    const ey = dt.getFullYear();
    const em = String(dt.getMonth() + 1).padStart(2, "0");
    const ed = String(dt.getDate()).padStart(2, "0");
    return `${ey}-${em}-${ed}`;
  }
  const eMonth = season.endMonth;
  const eDay = season.endDay || (eMonth === 2 ? 28 : [4, 6, 9, 11].includes(eMonth) ? 30 : 31);
  const endY = y;
  const em = String(eMonth).padStart(2, "0");
  const ed = String(eDay).padStart(2, "0");
  return `${endY}-${em}-${ed}`;
}

export function getDayOfWeekVN(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return "";
  const date = new Date(y, m - 1, d);
  const days = [
    "Chủ Nhật",
    "Thứ Hai",
    "Thứ Ba",
    "Thứ Tư",
    "Thứ Năm",
    "Thứ Sáu",
    "Thứ Bảy",
  ];
  return days[date.getDay()] || "";
}

export function generateTourCode(titleStr: string, locationStr: string): string {
  const text = (locationStr || titleStr || "VN")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toUpperCase();
  const words = text.match(/[A-Z]+/g) || ["TOUR"];
  const prefix = words.map((w) => w[0]).join("").slice(0, 3) || "VN";
  const yearSuffix = new Date().getFullYear().toString().slice(-2);
  const randomNum = Math.floor(100 + Math.random() * 900);
  return `TOUR-${prefix}${yearSuffix}-${randomNum}`;
}

export function isDateInSeason(dateStr: string, s?: Season): boolean {
  if (!dateStr || !s) return true;
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return true;
  const sMonth = s.startMonth;
  const eMonth = s.endMonth;
  const sDay = s.startDay || 1;
  const eDay = s.endDay || 31;
  if (sMonth < eMonth || (sMonth === eMonth && sDay <= eDay)) {
    if (m > sMonth && m < eMonth) return true;
    if (m === sMonth && m === eMonth) return d >= sDay && d <= eDay;
    if (m === sMonth) return d >= sDay;
    if (m === eMonth) return d <= eDay;
    return false;
  } else {
    if (m > sMonth || m < eMonth) return true;
    if (m === sMonth) return d >= sDay;
    if (m === eMonth) return d <= eDay;
    return false;
  }
}
