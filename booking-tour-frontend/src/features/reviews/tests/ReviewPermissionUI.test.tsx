import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import TourReviewsSection from "@/features/tours/components/TourReviewsSection";
import AdminReviewManagement from "@/features/reviews/components/AdminReviewManagement";
import { authSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { reviewService } from "@/features/reviews/services/reviewService";

vi.mock("@/features/reviews/services/reviewService", () => ({
  reviewService: {
    getTourReviews: vi.fn(),
    checkEligibility: vi.fn(),
    create: vi.fn(),
    getAdminReviews: vi.fn(),
    updateStatus: vi.fn(),
    remove: vi.fn(),
  },
}));

vi.mock("@/features/auth/services/authService", () => ({
  authService: {
    getCurrentUser: vi.fn().mockResolvedValue(null),
  },
}));

describe("Review UI permission checks", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("shows the customer review action when REVIEW_CREATE_OWN is present and eligibility allows it", async () => {
    authSession.setUser({
      id: 1,
      fullName: "Alice",
      email: "alice@example.com",
      role: "CUSTOMER",
      permissions: [PERMISSIONS.REVIEW_CREATE_OWN],
    });

    vi.mocked(reviewService.getTourReviews).mockResolvedValue([]);
    vi.mocked(reviewService.checkEligibility).mockResolvedValue({
      canReview: true,
      reason: "Bạn đáp ứng điều kiện đánh giá.",
      eligibleBookingId: 12,
    });

    render(<TourReviewsSection tour={{ id: 7 } as any} />);

    await waitFor(() => {
      expect(screen.getByText("Viết Đánh Giá Của Bạn")).toBeInTheDocument();
    });
  });

  it("hides the customer review action when REVIEW_CREATE_OWN is missing or eligibility is false", async () => {
    authSession.setUser({
      id: 1,
      fullName: "Alice",
      email: "alice@example.com",
      role: "CUSTOMER",
      permissions: [],
    });

    vi.mocked(reviewService.getTourReviews).mockResolvedValue([]);
    vi.mocked(reviewService.checkEligibility).mockResolvedValue({
      canReview: false,
      eligibleBookingId: null,
      reason: "Bạn chưa hoàn thành chuyến đi.",
    });

    render(<TourReviewsSection tour={{ id: 8 } as any} />);

    await waitFor(() => {
      expect(screen.queryByText("Viết Đánh Giá Của Bạn")).not.toBeInTheDocument();
    });
  });

  it("shows manager review management controls and report button for TOUR_MANAGER with REVIEW_REPORT", async () => {
    authSession.setUser({
      id: 2,
      fullName: "Manager",
      email: "manager@example.com",
      role: "TOUR_MANAGER",
      permissions: [
        PERMISSIONS.REVIEW_VIEW,
        PERMISSIONS.REVIEW_CREATE,
        PERMISSIONS.REVIEW_REPORT,
      ],
    });

    vi.mocked(reviewService.getAdminReviews).mockResolvedValue([
      {
        id: 30,
        tourId: 5,
        tourTitle: "Sapa Escape",
        userName: "Customer 1",
        rating: 5,
        content: "Excellent",
        status: "APPROVED",
        isReported: false,
        createdAt: "2026-09-01T00:00:00Z",
      },
    ]);

    render(<AdminReviewManagement />);

    await waitFor(() => {
      expect(screen.getByText("Quản Lý Đánh Giá & Bình Luận")).toBeInTheDocument();
    });

    // Manager can view & report, but cannot moderate or delete
    expect(screen.getByTitle("Báo cáo bình luận vi phạm cho Admin")).toBeInTheDocument();
    expect(screen.queryByTitle("Ẩn bình luận này")).not.toBeInTheDocument();
    expect(screen.queryByTitle("Xóa bình luận")).not.toBeInTheDocument();
  });

  it("shows moderation and delete buttons for ADMIN with REVIEW_MODERATE and REVIEW_DELETE", async () => {
    authSession.setUser({
      id: 1,
      fullName: "Admin",
      email: "admin@example.com",
      role: "ADMIN",
      permissions: [
        PERMISSIONS.REVIEW_VIEW,
        PERMISSIONS.REVIEW_CREATE,
        PERMISSIONS.REVIEW_MODERATE,
        PERMISSIONS.REVIEW_DELETE,
      ],
    });

    vi.mocked(reviewService.getAdminReviews).mockResolvedValue([
      {
        id: 30,
        tourId: 5,
        tourTitle: "Sapa Escape",
        userName: "Customer 1",
        rating: 5,
        content: "Excellent",
        status: "APPROVED",
        isReported: false,
        createdAt: "2026-09-01T00:00:00Z",
      },
    ]);

    render(<AdminReviewManagement />);

    await waitFor(() => {
      expect(screen.getByText("Quản Lý Đánh Giá & Bình Luận")).toBeInTheDocument();
    });

    expect(screen.getByTitle("Ẩn bình luận này")).toBeInTheDocument();
    expect(screen.getByTitle("Xóa bình luận")).toBeInTheDocument();
  });

  it("blocks review management for ADMIN and TOUR_GUIDE without Review permissions", async () => {
    authSession.setUser({
      id: 3,
      fullName: "Admin",
      email: "admin@example.com",
      role: "ADMIN",
      permissions: [],
    });

    const { unmount } = render(<AdminReviewManagement />);
    expect(screen.getByText("Bạn không có quyền xem quản lý đánh giá.")).toBeInTheDocument();

    unmount();

    authSession.setUser({
      id: 4,
      fullName: "Guide",
      email: "guide@example.com",
      role: "TOUR_GUIDE",
      permissions: [],
    });

    render(<AdminReviewManagement />);
    expect(screen.getByText("Bạn không có quyền xem quản lý đánh giá.")).toBeInTheDocument();
  });
});
