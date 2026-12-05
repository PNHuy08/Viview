export type DepartureStatus = "OPEN" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
export type AssignmentStatus = "PENDING" | "ACCEPTED" | "REJECTED";

export interface GuideDeparture {
  departureId: number;
  departureCode: string;
  tourId: number;
  tourCode: string;
  tourTitle: string;
  durationDays: number;
  startAt: string;
  endAt: string;
  capacity: number;
  bookedSeats: number;
  status: DepartureStatus;
  assignmentStatus?: AssignmentStatus;
  rejectionReason?: string;
  completedAt?: string;
}

export type GuideFilterStatus = "ALL" | "UPCOMING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

export interface GuideSummaryStats {
  totalDepartures: number;
  upcomingCount: number;
  inProgressCount: number;
  completedCount: number;
}

export interface Participant {
  bookingId: number;
  customerId: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  ticketQuantity: number;
  childQuantity: number;
  totalSeats: number;
  isCheckedIn: boolean;
  checkedInAt?: string;
  checkinNote?: string;
  bookingStatus: string;
}

export interface DepartureParticipantsSummary {
  departureId: number;
  totalBookings: number;
  totalSeatsReserved: number;
  totalCheckedInSeats: number;
  participants: Participant[];
}