import { apiClient } from "@/lib/api/client";
import type { Booking, BookingCreateRequest } from "../types/booking";

export const bookingService = {
  create: (data: BookingCreateRequest) =>
    apiClient<Booking>("/api/bookings", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  detail: (id: number) => apiClient<Booking>(`/api/bookings/${id}`),

  mine: () => apiClient<Booking[]>("/api/users/me/bookings"),

  cancel: (id: number) =>
    apiClient<Booking>(`/api/bookings/${id}/cancel`, {
      method: "POST",
    }),
};
