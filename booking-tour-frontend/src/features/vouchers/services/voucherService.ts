import { apiClient, publicApiClient } from "@/lib/api/client";
import { env } from "@/lib/config/env";
import { authSession } from "@/lib/auth/session";
import { ApiError } from "@/types/api";
import type {
  ApplyVoucherMockContext,
  ApplyVoucherRequest,
  ApplyVoucherResult,
  CustomerVoucher,
  DiscountType,
  Voucher,
  VoucherPayload,
} from "../types/voucher";
import { estimateDiscount } from "../utils/customerVoucherUtils";
import { createMockVouchers } from "./voucherMockData";

type RawVoucher = Partial<Record<keyof Voucher, unknown>>;
type RawCustomerVoucher = Partial<Record<keyof CustomerVoucher, unknown>>;

const numberOrNull = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const toDiscountType = (value: unknown): DiscountType =>
  value === "FIXED_AMOUNT" ? "FIXED_AMOUNT" : "PERCENTAGE";

/**
 * BE chỉ có một trường `discountValue` cho cả hai loại (% hoặc VND).
 * Tách lại theo `voucherType` để UI vẫn đọc discountPercent / discountValue như cũ.
 */
function splitDiscount(raw: { discountValue?: unknown }, voucherType: DiscountType) {
  const value = numberOrNull(raw.discountValue);
  return {
    discountPercent: voucherType === "PERCENTAGE" ? value : null,
    discountValue: voucherType === "FIXED_AMOUNT" ? value : null,
  };
}

function normalizeVoucher(raw: RawVoucher): Voucher {
  const voucherType = toDiscountType(raw.voucherType);

  return {
    id: Number(raw.id),
    voucherCode: String(raw.voucherCode ?? ""),
    tourId: Number(raw.tourId),
    tourName: typeof raw.tourName === "string" && raw.tourName ? raw.tourName : undefined,
    voucherType,
    ...splitDiscount(raw, voucherType),
    maxDiscount: numberOrNull(raw.maxDiscount),
    minOrderAmount: numberOrNull(raw.minOrderAmount) ?? 0,
    validFrom: String(raw.validFrom ?? ""),
    validTo: String(raw.validTo ?? ""),
    usageLimit: numberOrNull(raw.usageLimit),
    perUserLimit: numberOrNull(raw.perUserLimit),
    usedCount: numberOrNull(raw.usedCount) ?? 0,
    isActive: raw.isActive !== false,
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : undefined,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : undefined,
  };
}

function normalizeCustomerVoucher(raw: RawCustomerVoucher): CustomerVoucher {
  const voucherType = toDiscountType(raw.voucherType);

  return {
    id: Number(raw.id),
    voucherCode: String(raw.voucherCode ?? ""),
    voucherType,
    ...splitDiscount(raw, voucherType),
    maxDiscount: numberOrNull(raw.maxDiscount),
    minOrderAmount: numberOrNull(raw.minOrderAmount) ?? 0,
    validFrom: String(raw.validFrom ?? ""),
    validTo: String(raw.validTo ?? ""),
    usageLimit: numberOrNull(raw.usageLimit),
    usedCount: numberOrNull(raw.usedCount) ?? 0,
    perUserLimit: numberOrNull(raw.perUserLimit),
    userUsedCount: numberOrNull(raw.userUsedCount),
  };
}

function normalizeApplyResult(raw: Partial<Record<keyof ApplyVoucherResult, unknown>>): ApplyVoucherResult {
  const subtotal = numberOrNull(raw.subtotal) ?? 0;
  const finalAmount = numberOrNull(raw.finalAmount) ?? subtotal;
  const discountAmount = numberOrNull(raw.discountAmount) ?? Math.max(0, subtotal - finalAmount);

  return {
    voucherId: Number(raw.voucherId),
    voucherCode: String(raw.voucherCode ?? ""),
    subtotal,
    discountAmount,
    finalAmount,
  };
}

interface VoucherServiceApi {
  // Manager
  getVouchersForManager(): Promise<Voucher[]>;
  createVoucher(payload: VoucherPayload): Promise<Voucher>;
  updateVoucher(id: number, payload: VoucherPayload): Promise<Voucher>;
  toggleStatus(id: number): Promise<Voucher>;
  deleteVoucher(id: number): Promise<void>;
  // Customer
  getVouchersForTour(tourId: number): Promise<CustomerVoucher[]>;
  /** `context` (tourId + subtotal) is needed by both modes: the BE checks the voucher against that tour and amount. */
  applyVoucher(request: ApplyVoucherRequest, context?: ApplyVoucherMockContext): Promise<ApplyVoucherResult>;
}

// ---- Mock mode (NEXT_PUBLIC_USE_MOCK_API=true): in-memory store, lost on reload ----

let mockStore: Voucher[] | null = null;
let mockNextId = 100;
/** voucherId → times the (mock) logged-in customer already used it. Voucher 2 is exhausted for the demo. */
let mockUserUsage: Map<number, number> | null = null;

const mockVouchers = () => (mockStore ??= createMockVouchers());
const mockUsage = () => (mockUserUsage ??= new Map([[2, 1]]));
const mockDelay = () => new Promise<void>((resolve) => setTimeout(resolve, 150));

/** Test helper: forget all mock changes. */
export function resetMockVouchers() {
  mockStore = null;
  mockNextId = 100;
  mockUserUsage = null;
}

function assertUniqueMockCode(code: string, ignoreId?: number) {
  const exists = mockVouchers().some(
    (v) => v.id !== ignoreId && v.voucherCode.toUpperCase() === code.toUpperCase(),
  );
  if (exists) {
    throw new ApiError(`Mã "${code}" đã tồn tại.`, 409, "VOUCHER_CODE_EXISTS");
  }
}

function findMockVoucher(id: number): Voucher {
  const voucher = mockVouchers().find((v) => v.id === id);
  if (!voucher) throw new ApiError("Không tìm thấy mã khuyến mãi.", 404, "VOUCHER_NOT_FOUND");
  return voucher;
}

const isInWindow = (voucher: Voucher, now: number) =>
  now >= new Date(voucher.validFrom).getTime() && now <= new Date(voucher.validTo).getTime();

const mockService: VoucherServiceApi = {
  async getVouchersForManager() {
    await mockDelay();
    return mockVouchers().map((v) => ({ ...v }));
  },

  async createVoucher(payload) {
    await mockDelay();
    assertUniqueMockCode(payload.voucherCode);
    const now = new Date().toISOString();
    const created: Voucher = { ...payload, id: mockNextId++, usedCount: 0, createdAt: now, updatedAt: now };
    mockVouchers().push(created);
    return { ...created };
  },

  async updateVoucher(id, payload) {
    await mockDelay();
    const current = findMockVoucher(id);
    assertUniqueMockCode(payload.voucherCode, id);
    // A new tour makes the seeded tourName wrong; the page then resolves the name from the tour list.
    const tourName = payload.tourId === current.tourId ? current.tourName : undefined;
    Object.assign(current, payload, { tourName, updatedAt: new Date().toISOString() });
    return { ...current };
  },

  async toggleStatus(id) {
    await mockDelay();
    const current = findMockVoucher(id);
    current.isActive = !current.isActive;
    current.updatedAt = new Date().toISOString();
    return { ...current };
  },

  async deleteVoucher(id) {
    await mockDelay();
    findMockVoucher(id);
    mockStore = mockVouchers().filter((v) => v.id !== id);
  },

  /** Valid vouchers of the tour (active and inside the time window), like the real endpoint. */
  async getVouchersForTour(tourId) {
    await mockDelay();
    const now = Date.now();
    return mockVouchers()
      .filter((v) => v.tourId === tourId && v.isActive && isInWindow(v, now))
      .map((v) => ({
        id: v.id,
        voucherCode: v.voucherCode,
        voucherType: v.voucherType,
        discountPercent: v.discountPercent,
        discountValue: v.discountValue,
        maxDiscount: v.maxDiscount,
        minOrderAmount: v.minOrderAmount,
        validFrom: v.validFrom,
        validTo: v.validTo,
        usageLimit: v.usageLimit,
        usedCount: v.usedCount,
        perUserLimit: v.perUserLimit,
        userUsedCount: mockUsage().get(v.id) ?? 0,
      }));
  },

  /** Same rules and error codes as the real backend. */
  async applyVoucher(request, context) {
    await mockDelay();
    const voucher = mockVouchers().find(
      (v) => v.voucherCode.toUpperCase() === request.voucherCode.trim().toUpperCase(),
    );
    if (!voucher) throw new ApiError("Mã giảm giá không tồn tại.", 404, "VOUCHER_NOT_FOUND");
    if (context && voucher.tourId !== context.tourId) {
      throw new ApiError("Mã không áp dụng cho tour này.", 409, "VOUCHER_NOT_FOR_TOUR");
    }
    if (!voucher.isActive) throw new ApiError("Mã giảm giá đã bị tạm dừng.", 409, "VOUCHER_INACTIVE");
    if (!isInWindow(voucher, Date.now())) {
      throw new ApiError("Mã giảm giá đã hết hạn hoặc chưa có hiệu lực.", 409, "VOUCHER_EXPIRED");
    }
    if (voucher.usageLimit != null && voucher.usedCount >= voucher.usageLimit) {
      throw new ApiError("Mã đã hết lượt sử dụng.", 409, "VOUCHER_USED_UP");
    }
    if (voucher.perUserLimit != null && (mockUsage().get(voucher.id) ?? 0) >= voucher.perUserLimit) {
      throw new ApiError("Bạn đã dùng mã này rồi.", 409, "VOUCHER_ALREADY_USED");
    }

    const subtotal = context?.subtotal ?? 0;
    if (subtotal < voucher.minOrderAmount) {
      throw new ApiError("Đơn hàng chưa đạt giá trị tối thiểu.", 409, "VOUCHER_MIN_ORDER");
    }

    const discountAmount = estimateDiscount(
      {
        voucherType: voucher.voucherType,
        discountPercent: voucher.discountPercent,
        discountValue: voucher.discountValue,
        maxDiscount: voucher.maxDiscount,
      },
      subtotal,
    );

    return {
      voucherId: voucher.id,
      voucherCode: voucher.voucherCode,
      subtotal,
      discountAmount,
      finalAmount: subtotal - discountAmount,
    };
  },
};

// ---- Real API ----

const apiService: VoucherServiceApi = {
  /** Active, paused and expired vouchers, for the manager. Errors are thrown; an empty list stays empty. */
  async getVouchersForManager() {
    const vouchers = await apiClient<RawVoucher[]>("/api/vouchers");
    return Array.isArray(vouchers) ? vouchers.map(normalizeVoucher) : [];
  },

  async createVoucher(payload) {
    const created = await apiClient<RawVoucher>("/api/vouchers", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return normalizeVoucher(created);
  },

  async updateVoucher(id, payload) {
    const updated = await apiClient<RawVoucher>(`/api/vouchers/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return normalizeVoucher(updated);
  },

  /** Pause / resume a voucher. */
  async toggleStatus(id) {
    const toggled = await apiClient<RawVoucher>(`/api/vouchers/${id}/toggle-active`, {
      method: "PATCH",
    });
    return normalizeVoucher(toggled);
  },

  async deleteVoucher(id) {
    return apiClient<void>(`/api/vouchers/${id}`, { method: "DELETE" });
  },

  /**
   * Valid vouchers of a tour, for the booking panel. Public, but a logged-in customer goes through the
   * authenticated client so the response includes `userUsedCount`.
   */
  async getVouchersForTour(tourId) {
    const path = `/api/vouchers/tour/${tourId}`;
    const client = authSession.isAuthenticated() ? apiClient : publicApiClient;
    const vouchers = await client<RawCustomerVoucher[]>(path);
    return Array.isArray(vouchers) ? vouchers.map(normalizeCustomerVoucher) : [];
  },

  /** BE validates the voucher for this tour and amount, and returns the confirmed discount. */
  async applyVoucher(request, context) {
    if (!context) {
      throw new ApiError("Thiếu thông tin tour hoặc tổng tiền để áp dụng mã.", 400, "VOUCHER_CONTEXT_MISSING");
    }

    const result = await apiClient<Partial<Record<keyof ApplyVoucherResult, unknown>>>("/api/vouchers/apply", {
      method: "POST",
      body: JSON.stringify({
        voucherCode: request.voucherCode.trim(),
        tourId: context.tourId,
        amount: context.subtotal,
      }),
    });
    return normalizeApplyResult(result);
  },
};

/** The mode is read on every call, so a test (or a restart with the flag) switches without re-importing. */
const current = () => (env.useMockApi ? mockService : apiService);

export const voucherService: VoucherServiceApi = {
  getVouchersForManager: () => current().getVouchersForManager(),
  createVoucher: (payload) => current().createVoucher(payload),
  updateVoucher: (id, payload) => current().updateVoucher(id, payload),
  toggleStatus: (id) => current().toggleStatus(id),
  deleteVoucher: (id) => current().deleteVoucher(id),
  getVouchersForTour: (tourId) => current().getVouchersForTour(tourId),
  applyVoucher: (request, context) => current().applyVoucher(request, context),
};
