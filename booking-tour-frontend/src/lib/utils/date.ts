/**
 * Tiện ích xử lý định dạng ngày tháng tiếng Việt chuẩn dd/mm/yyyy
 */

/**
 * Định dạng chuỗi ngày (ISO hoặc Date) thành dd/mm/yyyy hoặc Thứ..., dd/mm/yyyy
 */
export function formatDateVN(
  dateInput?: string | Date | null,
  options?: { includeWeekday?: boolean; fallback?: string }
): string {
  if (!dateInput) return options?.fallback || "";

  let year: number;
  let month: number;
  let day: number;
  let weekdayIndex = -1;

  if (typeof dateInput === "string") {
    // Nếu là dạng ISO YYYY-MM-DD hoặc YYYY-MM-DDTHH:mm:ss
    const match = dateInput.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      year = parseInt(match[1], 10);
      month = parseInt(match[2], 10);
      day = parseInt(match[3], 10);
      const d = new Date(year, month - 1, day);
      weekdayIndex = d.getDay();
    } else {
      const d = new Date(dateInput);
      if (isNaN(d.getTime())) return dateInput;
      year = d.getFullYear();
      month = d.getMonth() + 1;
      day = d.getDate();
      weekdayIndex = d.getDay();
    }
  } else {
    year = dateInput.getFullYear();
    month = dateInput.getMonth() + 1;
    day = dateInput.getDate();
    weekdayIndex = dateInput.getDay();
  }

  const dd = String(day).padStart(2, "0");
  const mm = String(month).padStart(2, "0");
  const formatted = `${dd}/${mm}/${year}`;

  if (options?.includeWeekday && weekdayIndex >= 0) {
    const WEEKDAYS = [
      "Chủ Nhật",
      "Thứ Hai",
      "Thứ Ba",
      "Thứ Tư",
      "Thứ Năm",
      "Thứ Sáu",
      "Thứ Bảy",
    ];
    return `${WEEKDAYS[weekdayIndex]}, ${formatted}`;
  }

  return formatted;
}

/**
 * Định dạng ngày giờ chuẩn: HH:mm, dd/mm/yyyy
 */
export function formatDateTimeVN(dateInput?: string | Date | null): string {
  if (!dateInput) return "";
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return "";
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}, ${formatDateVN(d)}`;
}

/**
 * Chuyển YYYY-MM-DD -> dd/mm/yyyy
 */
export function isoToVNDate(isoDate?: string): string {
  if (!isoDate) return "";
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }
  return formatDateVN(isoDate);
}

/**
 * Chuyển dd/mm/yyyy -> YYYY-MM-DD
 */
export function vnDateToIso(vnDate?: string): string {
  if (!vnDate) return "";
  const match = vnDate.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return "";
  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);

  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900 || year > 2100) {
    return "";
  }

  // Kiểm tra ngày hợp lệ trong tháng
  const testDate = new Date(year, month - 1, day);
  if (
    testDate.getFullYear() !== year ||
    testDate.getMonth() !== month - 1 ||
    testDate.getDate() !== day
  ) {
    return "";
  }

  const dd = String(day).padStart(2, "0");
  const mm = String(month).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

/**
 * Kiểm tra xem ngày có ở hiện tại hoặc tương lai không
 */
export function isDepartureUpcoming(startAtStr?: string): boolean {
  if (!startAtStr) return true;
  const match = startAtStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  let d: Date;
  if (match) {
    d = new Date(parseInt(match[1], 10), parseInt(match[2], 10) - 1, parseInt(match[3], 10));
  } else {
    d = new Date(startAtStr);
  }
  if (isNaN(d.getTime())) return true;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d >= today;
}
