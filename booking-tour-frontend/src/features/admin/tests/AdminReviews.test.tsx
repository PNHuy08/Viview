import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import AdminReviews from "../components/AdminReviews";
import { reviewService } from "@/features/reviews/services/reviewService";

vi.mock("@/features/reviews/services/reviewService", () => ({
  reviewService: {
    getAdminReviews: vi.fn(),
    updateStatus: vi.fn(),
    reportReview: vi.fn(),
    dismissReport: vi.fn(),
    remove: vi.fn(),
  },
}));

const mockReviews = [
  {
    id: 1,
    tourId: 10,
    tourTitle: "Tour Hạ Long 3N2Đ",
    userId: 101,
    userName: "Nguyễn Văn A",
    rating: 5,
    content: "Dịch vụ rất tốt và chuyên nghiệp",
    status: "APPROVED" as const,
    isReported: false,
    createdAt: "2026-09-28T09:30:00Z",
  },
  {
    id: 2,
    tourId: 20,
    tourTitle: "Tour Sa Pa 2N1Đ",
    userId: 102,
    userName: "Trần Thị B",
    rating: 3,
    content: "Khách sạn hơi xa trung tâm",
    status: "HIDDEN" as const,
    isReported: true,
    reportReason: "Ngôn từ không phù hợp",
    reportedByName: "Tour Manager",
    createdAt: "2026-09-26T14:15:00Z",
  },
];

describe("AdminReviews Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(reviewService.getAdminReviews).mockResolvedValue(mockReviews);
  });

  it("renders table headers and reviews after loading", async () => {
    render(<AdminReviews />);

    expect(screen.getByText(/Đang tải danh sách đánh giá/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Nguyễn Văn A")).toBeInTheDocument();
      expect(screen.getByText("Tour Hạ Long 3N2Đ")).toBeInTheDocument();
      expect(screen.getByText("“Dịch vụ rất tốt và chuyên nghiệp”")).toBeInTheDocument();
      expect(screen.getByText("Trần Thị B")).toBeInTheDocument();
      expect(screen.getByText(/Ngôn từ không phù hợp/i)).toBeInTheDocument();
    });
  });

  it("filters reviews by search keyword", async () => {
    render(<AdminReviews />);

    await waitFor(() => {
      expect(screen.getByText("Nguyễn Văn A")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/Tìm khách hàng, tour, nội dung/i);
    fireEvent.change(searchInput, { target: { value: "Sa Pa" } });

    expect(screen.queryByText("Nguyễn Văn A")).not.toBeInTheDocument();
    expect(screen.getByText("Trần Thị B")).toBeInTheDocument();
  });

  it("calls updateStatus when toggle status button is clicked", async () => {
    vi.mocked(reviewService.updateStatus).mockResolvedValue({
      ...mockReviews[0],
      status: "HIDDEN",
    });

    render(<AdminReviews />);

    await waitFor(() => {
      expect(screen.getByText("Nguyễn Văn A")).toBeInTheDocument();
    });

    const hideButtons = screen.getAllByRole("button", { name: /Ẩn/i });
    fireEvent.click(hideButtons[0]);

    await waitFor(() => {
      expect(reviewService.updateStatus).toHaveBeenCalledWith(1, "HIDDEN");
    });
  });

  it("calls dismissReport when dismiss report button is clicked", async () => {
    vi.mocked(reviewService.dismissReport).mockResolvedValue({
      ...mockReviews[1],
      isReported: false,
    });

    render(<AdminReviews />);

    await waitFor(() => {
      expect(screen.getByText("Trần Thị B")).toBeInTheDocument();
    });

    const dismissButton = screen.getByRole("button", { name: /Bỏ báo cáo/i });
    fireEvent.click(dismissButton);

    await waitFor(() => {
      expect(reviewService.dismissReport).toHaveBeenCalledWith(2);
    });
  });

  it("calls remove review when delete button is clicked and confirmed", async () => {
    vi.spyOn(window, "confirm").mockImplementation(() => true);
    vi.mocked(reviewService.remove).mockResolvedValue(undefined);

    render(<AdminReviews />);

    await waitFor(() => {
      expect(screen.getByText("Nguyễn Văn A")).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByTitle(/Xóa vĩnh viễn/i);
    fireEvent.click(deleteButtons[0]);

    expect(window.confirm).toHaveBeenCalled();
    await waitFor(() => {
      expect(reviewService.remove).toHaveBeenCalledWith(1);
    });
  });
});
