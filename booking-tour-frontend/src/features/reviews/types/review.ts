export type ReviewStatus = "APPROVED" | "HIDDEN" | "PENDING";

export interface Review {
  id: number;
  parentId?: number | null;
  tourId: number;
  tourTitle?: string;
  userId?: number;
  userName?: string;
  userEmail?: string;
  userRole?: string;
  bookingId?: number;
  rating: number;
  content: string;
  isReported?: boolean;
  reportReason?: string;
  reportedByName?: string;
  reportedAt?: string;
  status: ReviewStatus;
  createdAt?: string;
  replies?: Review[];
}

export interface CreateReviewRequest {
  tourId: number;
  parentId?: number | null;
  bookingId?: number;
  authorName?: string;
  rating: number;
  content: string;
}

export interface UpdateReviewStatusRequest {
  status: ReviewStatus;
}

export interface ReviewEligibility {
  canReview: boolean;
  eligibleBookingId: number | null;
  reason: string;
  role?: string | null;
}
