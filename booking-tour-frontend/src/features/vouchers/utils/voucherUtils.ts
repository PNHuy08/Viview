import { formatMoney } from "@/lib/utils/money";
import type {
  Voucher,
  VoucherFormErrors,
  VoucherFormValues,
  VoucherPayload,
  VoucherStatus,
} from "../types/voucher";

export const VOUCHER_CODE_MAX_LENGTH = 50;

export const VOUCHER_STATUS_LABEL: Record<VoucherStatus, string> = {
  RUNNING: "ĐANG CHẠY",
  UPCOMING: "SẮP DIỄN RA",
  EXPIRED: "ĐÃ HẾT HẠN",
  USED_UP: "HẾT LƯỢT",
  PAUSED: "TẠM DỪNG",
};

/** Derived status. Order matters: a paused voucher stays "paused" even when it is also expired. */
export function getVoucherStatus(voucher: Voucher, now: Date = new Date()): VoucherStatus {
  if (!voucher.isActive) return "PAUSED";

  const time = now.getTime();
  if (time > new Date(voucher.validTo).getTime()) return "EXPIRED";
  if (voucher.usageLimit != null && voucher.usedCount >= voucher.usageLimit) return "USED_UP";
  if (time < new Date(voucher.validFrom).getTime()) return "UPCOMING";
  return "RUNNING";
}

/** 0-100 for the usage bar. 0 when the voucher has no usage limit. */
export function getUsagePercent(voucher: Pick<Voucher, "usageLimit" | "usedCount">): number {
  if (voucher.usageLimit == null || voucher.usageLimit <= 0) return 0;
  return Math.min(100, Math.round((voucher.usedCount / voucher.usageLimit) * 100));
}

function formatPercent(value: number | null): string {
  if (value == null) return "0%";
  return `${Number.isInteger(value) ? value : value.toFixed(2).replace(/\.?0+$/, "")}%`;
}

/** Badge text of the "Mức Giảm" column: "GIẢM 15%" or "GIẢM 500.000 Đ". */
export function formatDiscountBadge(voucher: Voucher): string {
  if (voucher.voucherType === "FIXED_AMOUNT") {
    return `GIẢM ${formatMoney(voucher.discountValue ?? 0).replace(" đ", " Đ")}`;
  }
  return `GIẢM ${formatPercent(voucher.discountPercent)}`;
}

/** One-line description built from the real fields (the data model has no program name or description). */
export function describeVoucher(voucher: Voucher, tourName?: string): string {
  const target = tourName ? ` cho tour ${tourName}` : "";
  const discount =
    voucher.voucherType === "FIXED_AMOUNT"
      ? `Giảm ${formatMoney(voucher.discountValue ?? 0)}`
      : `Giảm ${formatPercent(voucher.discountPercent)}${
          voucher.maxDiscount != null ? ` tối đa ${formatMoney(voucher.maxDiscount)}` : ""
        }`;
  const min =
    voucher.minOrderAmount > 0 ? ` cho đơn từ ${formatMoney(voucher.minOrderAmount)}` : "";
  return `${discount}${target}${min}`;
}

/** dd/mm/yyyy in the browser's local time zone (the backend sends UTC Instants). */
export function formatVoucherDate(iso?: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (isNaN(date.getTime())) return "";
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${date.getFullYear()}`;
}

/** ISO Instant → value for `<input type="datetime-local">` (local time). */
export function isoToLocalInput(iso?: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

/** `datetime-local` value (local time) → ISO Instant. */
export function localInputToIso(value: string): string {
  return new Date(value).toISOString();
}

export function emptyVoucherForm(tourId?: number): VoucherFormValues {
  const start = new Date();
  start.setSeconds(0, 0);
  const end = new Date(start);
  end.setMonth(end.getMonth() + 1);

  return {
    voucherCode: "",
    tourId: tourId ? String(tourId) : "",
    voucherType: "PERCENTAGE",
    discountPercent: "",
    discountValue: "",
    maxDiscount: "",
    minOrderAmount: "",
    validFrom: isoToLocalInput(start.toISOString()),
    validTo: isoToLocalInput(end.toISOString()),
    usageLimit: "",
    perUserLimit: "",
    isActive: true,
  };
}

const numberToText = (value: number | null | undefined) => (value == null ? "" : String(value));

export function toFormValues(voucher: Voucher): VoucherFormValues {
  return {
    voucherCode: voucher.voucherCode,
    tourId: String(voucher.tourId),
    voucherType: voucher.voucherType,
    discountPercent: numberToText(voucher.discountPercent),
    discountValue: numberToText(voucher.discountValue),
    maxDiscount: numberToText(voucher.maxDiscount),
    minOrderAmount: numberToText(voucher.minOrderAmount),
    validFrom: isoToLocalInput(voucher.validFrom),
    validTo: isoToLocalInput(voucher.validTo),
    usageLimit: numberToText(voucher.usageLimit),
    perUserLimit: numberToText(voucher.perUserLimit),
    isActive: voucher.isActive,
  };
}

const isBlank = (value: string) => value.trim() === "";
const toNumberOrNull = (value: string) => (isBlank(value) ? null : Number(value));

/** Call only after `validateVoucherForm` returned no errors. */
export function toVoucherPayload(values: VoucherFormValues): VoucherPayload {
  const percent = values.voucherType === "PERCENTAGE";
  return {
    voucherCode: values.voucherCode.trim().toUpperCase(),
    tourId: Number(values.tourId),
    voucherType: values.voucherType,
    discountPercent: percent ? toNumberOrNull(values.discountPercent) : null,
    // discountValue: percent ? null : toNumberOrNull(values.discountValue),
    discountValue:  toNumberOrNull(percent ? values.discountPercent : values.discountValue),
    maxDiscount: percent ? toNumberOrNull(values.maxDiscount) : null,
    minOrderAmount: toNumberOrNull(values.minOrderAmount) ?? 0,
    validFrom: localInputToIso(values.validFrom),
    validTo: localInputToIso(values.validTo),
    usageLimit: toNumberOrNull(values.usageLimit),
    perUserLimit: toNumberOrNull(values.perUserLimit),
    isActive: values.isActive,
  };
}

function hasMoreThanTwoDecimals(value: number) {
  return Math.round(value * 100) / 100 !== value;
}

/** Client-side checks before sending. The backend stays the source of truth. */
export function validateVoucherForm(
  values: VoucherFormValues,
  options: { usedCount?: number } = {},
): VoucherFormErrors {
  const errors: VoucherFormErrors = {};
  const code = values.voucherCode.trim().toUpperCase();

  if (!code) {
    errors.voucherCode = "Vui lòng nhập mã voucher.";
  } else if (code.length > VOUCHER_CODE_MAX_LENGTH) {
    errors.voucherCode = `Mã voucher tối đa ${VOUCHER_CODE_MAX_LENGTH} ký tự.`;
  } else if (!/^[A-Z0-9_-]+$/.test(code)) {
    errors.voucherCode = "Mã chỉ gồm chữ không dấu, số, dấu gạch ngang và gạch dưới.";
  }

  if (!values.tourId || Number(values.tourId) <= 0) {
    errors.tourId = "Vui lòng chọn tour áp dụng.";
  }

  if (values.voucherType === "PERCENTAGE") {
    const percent = Number(values.discountPercent);
    if (isBlank(values.discountPercent) || Number.isNaN(percent)) {
      errors.discountPercent = "Vui lòng nhập phần trăm giảm.";
    } else if (percent <= 0 || percent > 100) {
      errors.discountPercent = "Phần trăm giảm phải lớn hơn 0 và tối đa 100.";
    } else if (hasMoreThanTwoDecimals(percent)) {
      errors.discountPercent = "Tối đa 2 chữ số thập phân.";
    }

    if (!isBlank(values.maxDiscount)) {
      const max = Number(values.maxDiscount);
      if (Number.isNaN(max) || max <= 0) {
        errors.maxDiscount = "Mức giảm tối đa phải lớn hơn 0 (hoặc để trống).";
      }
    }
  } else {
    const amount = Number(values.discountValue);
    if (isBlank(values.discountValue) || Number.isNaN(amount)) {
      errors.discountValue = "Vui lòng nhập số tiền giảm.";
    } else if (amount <= 0) {
      errors.discountValue = "Số tiền giảm phải lớn hơn 0.";
    }
  }

  if (!isBlank(values.minOrderAmount)) {
    const min = Number(values.minOrderAmount);
    if (Number.isNaN(min) || min < 0) {
      errors.minOrderAmount = "Đơn tối thiểu không được âm.";
    }
  }

  const from = isBlank(values.validFrom) ? NaN : new Date(values.validFrom).getTime();
  const to = isBlank(values.validTo) ? NaN : new Date(values.validTo).getTime();
  if (Number.isNaN(from)) errors.validFrom = "Vui lòng chọn thời điểm bắt đầu.";
  if (Number.isNaN(to)) errors.validTo = "Vui lòng chọn thời điểm kết thúc.";
  if (!Number.isNaN(from) && !Number.isNaN(to) && to <= from) {
    errors.validTo = "Thời điểm kết thúc phải sau thời điểm bắt đầu.";
  }

  if (!isBlank(values.usageLimit)) {
    const limit = Number(values.usageLimit);
    if (!Number.isInteger(limit) || limit < 1) {
      errors.usageLimit = "Giới hạn lượt dùng phải là số nguyên từ 1 (hoặc để trống).";
    } else if (options.usedCount != null && limit < options.usedCount) {
      errors.usageLimit = `Không được nhỏ hơn số lượt đã dùng (${options.usedCount}).`;
    }
  }

  if (!isBlank(values.perUserLimit)) {
    const limit = Number(values.perUserLimit);
    if (!Number.isInteger(limit) || limit < 1) {
      errors.perUserLimit = "Giới hạn mỗi khách phải là số nguyên từ 1 (hoặc để trống).";
    }
  }

  return errors;
}
