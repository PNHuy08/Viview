export interface GuideAssignedTour {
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
  checkedInSeats: number;
  totalBookings: number;
  status: "OPEN" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  assignmentStatus: "PENDING" | "ACCEPTED" | "REJECTED";
  rejectionReason?: string | null;
  respondedAt?: string | null;
  completedAt?: string | null;
}

export interface ManagerGuide {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  picture?: string | null;
  active: boolean;
  averageRating: number;
  totalDepartures: number;
  activeDeparturesCount: number;
  completedDeparturesCount: number;
  currentStatus: "AVAILABLE" | "ON_TOUR" | "INACTIVE";
  assignedTours: GuideAssignedTour[];
}

export interface ManagerTourDepartureOption {
  departureId: number;
  departureCode: string;
  tourId: number;
  tourCode: string;
  tourTitle: string;
  startAt: string;
  endAt: string;
  status: string;
  currentGuideId?: number | null;
  currentGuideName?: string | null;
}
