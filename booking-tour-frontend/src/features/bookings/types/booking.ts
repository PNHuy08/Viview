import type { TourCard, Departure } from "@/features/tours/types/tour";
import type { AppliedVoucher } from "@/features/vouchers/types/voucher";

export interface BookingCreateRequest {
  tourDepartureId: number;
  childQuantity: number;
  ticketQuantity: number;
  /** Voucher chosen by the customer and the discount the backend confirmed for it. The backend validates both again. */
  voucherCode?: string;
  discountAmount?: number;
}

export interface Booking {
  id: number;
  userId: number;
  departureId: number;
  bookedAt: string;
  childQuantity: number;
  ticketQuantity: number;
  /** Final amount after the voucher; this is what Stripe charges. */
  totalPrice: number;
  status: string;
  subtotal?: number;
  discountAmount?: number;
  voucherCode?: string;
}

export interface BookingDraft {
  tour: TourCard;
  departure: Departure;
  ticketQuantity: number;
  childQuantity: number;
  estimatedTotal: number;
  /** Applied voucher, or just the code when it was chosen while logged out. Re-applied on the checkout page. */
  voucher?: AppliedVoucher | { voucherCode: string };
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  contactAddress?: string;
  notes?: string;
}
