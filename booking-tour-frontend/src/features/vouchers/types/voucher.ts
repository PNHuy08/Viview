export type DiscountType = "PERCENTAGE" | "FIXED_AMOUNT";

/** Voucher as returned by the backend (BigDecimal → number, Instant → ISO string). */
export interface Voucher {
  id: number;
  voucherCode: string;
  tourId: number;
  /** Optional: only when the backend sends it. Otherwise the page resolves the name from the tour list. */
  tourName?: string;
  voucherType: DiscountType;
  /** Used when `discountType` is PERCENT (e.g. 10 = 10%). */
  discountPercent: number | null;
  /** VND, used when `discountType` is FIXED_AMOUNT. */
  discountValue: number | null;
  /** VND cap for PERCENT vouchers; null = no cap. */
  maxDiscount: number | null;
  minOrderAmount: number;
  validFrom: string;
  validTo: string;
  /** null = unlimited. */
  usageLimit: number | null;
  /** null = no per-customer limit. */
  perUserLimit: number | null;
  usedCount: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/** Body of POST /api/vouchers and PUT /api/vouchers/{id}. */
export interface VoucherPayload {
  voucherCode: string;
  tourId: number;
  voucherType: DiscountType;
  discountPercent: number | null;
  discountValue: number | null;
  maxDiscount: number | null;
  minOrderAmount: number;
  validFrom: string;
  validTo: string;
  usageLimit: number | null;
  perUserLimit: number | null;
  isActive: boolean;
}

/** Status shown in the manager table. Derived on the client, there is no DB column for it. */
export type VoucherStatus = "RUNNING" | "UPCOMING" | "EXPIRED" | "USED_UP" | "PAUSED";

/** Text values of the create/edit form. Dates are `datetime-local` strings (YYYY-MM-DDTHH:mm, local time). */
export interface VoucherFormValues {
  voucherCode: string;
  tourId: string;
  voucherType: DiscountType;
  discountPercent: string;
  discountValue: string;
  maxDiscount: string;
  minOrderAmount: string;
  validFrom: string;
  validTo: string;
  usageLimit: string;
  perUserLimit: string;
  isActive: boolean;
}

export type VoucherFormErrors = Partial<Record<keyof VoucherFormValues, string>>;

// ---- Customer side (booking flow) ----

/** A voucher of one tour as shown to a customer in the booking panel. */
export interface CustomerVoucher {
  id: number;
  voucherCode: string;
  voucherType: DiscountType;
  discountPercent: number | null;
  discountValue: number | null;
  maxDiscount: number | null;
  minOrderAmount: number;
  validFrom: string;
  validTo: string;
  usageLimit: number | null;
  usedCount: number;
  perUserLimit: number | null;
  /** How many times the logged-in customer already used it. Only sent when a token is present. */
  userUsedCount?: number | null;
}

/** Why a listed voucher can't be selected right now. */
export type VoucherUnavailableReason = "MIN_ORDER" | "USED_UP" | "USER_LIMIT";

export interface VoucherAvailability {
  available: boolean;
  reason?: VoucherUnavailableReason;
  /** VND still missing to reach the minimum order. Only for `MIN_ORDER`. */
  missingAmount?: number;
}

/** Body of POST /api/vouchers/apply. */
export interface ApplyVoucherRequest {
  voucherCode: string;
  tourDepartureId: number;
  ticketQuantity: number;
  childQuantity: number;
}

/** Discount confirmed by the backend. This is the only discount the UI shows after a voucher is selected. */
export interface AppliedVoucher {
  voucherId: number;
  voucherCode: string;
  subtotal: number;
  discountAmount: number;
  finalAmount: number;
}

export type ApplyVoucherResult = AppliedVoucher;

/** Extra info only the mock mode needs (the real backend reads the price from the departure). */
export interface ApplyVoucherMockContext {
  subtotal: number;
  tourId: number;
}
