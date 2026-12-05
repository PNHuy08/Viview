export interface Payment {
  id: number;
  billId?: number;
  amount?: number;
  transactionCode?: string;
  status?: string;
  paymentMethod?: string;
  createdAt?: string;
  paidAt?: string;
  checkoutUrl?: string;
  expiresAt?: number,
}


export type PaymentStatus =
  | "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "REFUNDING" | "REFUNDED";




export interface PaymentAdminRow {
  paymentId: number;
  transactionCode: string;
  bookingId: number;
  customerName: string;
  tourName: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  createdAt: string;
}





export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface BalanceResponse{
  available:number;
  pending:number;
  currency:string;
}

export interface PaymentCountResponse{
  paid:number;
  total:number;
}