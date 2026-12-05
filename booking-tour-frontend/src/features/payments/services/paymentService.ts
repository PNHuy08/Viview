import { apiClient } from "@/lib/api/client";
import type { BalanceResponse, Payment, PaymentAdminRow, PaymentCountResponse, PaymentStatus } from "../types/payment";
import { PageResponse } from "@/types/api";

type RecordValue = Record<string, unknown>;

interface PaymentConfirmation {
  booking: {
    id: number;
    userId: number;
    departureId: number;
    bookedAt: string;
    childQuantity: number;
    ticketQuantity: number;
    totalPrice: number;
    status: string;
  };
  tour: {
    id: number;
    tourCode: string;
    title: string;
  };
  departure: {
    id: number;
    startAt: string;
    endAt?: string;
    capacity: number;
    status: string;
  };
  bill: {
    id: number;
    bookingId: number;
    amount: number;
    createdAt: string;
  };
  payment: Payment;
}

function recordOf(value: unknown): RecordValue {
  return value && typeof value === "object" ? (value as RecordValue) : {};
}

function numberOf(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function stringOf(value: unknown) {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function normalizePayment(value: unknown): Payment {
  const record = recordOf(value);
  return {
    id: numberOf(record.id) ?? 0,
    billId: numberOf(record.billId),
    amount: numberOf(record.amount),
    transactionCode: stringOf(record.transactionCode),
    status: stringOf(record.status) ?? "PENDING",
    paymentMethod: stringOf(record.paymentMethod),
    createdAt: stringOf(record.createdAt),
    paidAt: stringOf(record.paidAt),
    checkoutUrl: stringOf(record.checkoutUrl),
    expiresAt: numberOf(record.expiresAt),
  };
}

function normalizeAdminRow(value: unknown): PaymentAdminRow {
  const r = recordOf(value);
  return {
    paymentId: numberOf(r.paymentId) ?? 0,
    transactionCode: stringOf(r.transactionCode) ?? "",
    bookingId: numberOf(r.bookingId) ?? 0,
    customerName: stringOf(r.customerName) ?? "",
    tourName: stringOf(r.tourName) ?? "",
    amount: numberOf(r.amount) ?? 0,
    method: stringOf(r.method) ?? "",
    status: (stringOf(r.status) ?? "PENDING") as PaymentStatus,
    createdAt: stringOf(r.createdAt) ?? "",
  };
}

export const paymentService = {
  create: async (bookingId: number, paymentMethod: string = "STRIPE") => {
    const raw = await apiClient<unknown>("/api/payments", {
      method: "POST",
      body: JSON.stringify({ bookingId, paymentMethod }),
    });
    return normalizePayment(raw);
  },

  adminList: async (params: {
    status?: PaymentStatus | "";
    method?: string;
    page: number;
    size: number;
  }): Promise<PageResponse<PaymentAdminRow>> => {
    const qs = new URLSearchParams();
    if (params.status) qs.set("status", params.status); // rỗng thì không gửi
    if (params.method) qs.set("method", params.method);
    qs.set("page", String(params.page));
    qs.set("size", String(params.size));

    const raw = recordOf(
      await apiClient<unknown>(`/api/payments?${qs.toString()}`)
    );
    return {
      content: Array.isArray(raw.content) ? raw.content.map(normalizeAdminRow) : [],
      totalElements: numberOf(raw.totalElements) ?? 0,
      totalPages: numberOf(raw.totalPages) ?? 0,
      page: numberOf(raw.number) ?? 0,
      size: numberOf(raw.size) ?? params.size,
    };
  },

  refund: async (paymentId: number) => {
    await apiClient<unknown>(`/api/payments/${paymentId}/refund`, {
      method: "POST",
    });
  },

  getBalance: async () => {
    return await apiClient<BalanceResponse>(`/api/payments/balance`, {
      method: "GET",
    });
  },

  getPaymentCount: () =>
  apiClient<PaymentCountResponse>(`/api/payments/paid/count`, {
    method: "GET",
  }),

  getPendingCount: () =>
  apiClient<number>(`/api/payments/pending/count`, {
    method: "GET",
  }),
};