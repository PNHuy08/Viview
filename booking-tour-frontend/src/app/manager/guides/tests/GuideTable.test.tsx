import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import GuideTable from "../components/GuideTable";
import type { ManagerGuide } from "../types/guideManager";

const mockGuides: ManagerGuide[] = [
  {
    id: 1,
    fullName: "Trần Quốc Hưng",
    email: "guide@example.com",
    phone: "0988 776 655",
    picture: null,
    active: true,
    averageRating: 4.95,
    totalDepartures: 12,
    activeDeparturesCount: 2,
    completedDeparturesCount: 10,
    currentStatus: "AVAILABLE",
    assignedTours: [
      {
        departureId: 100,
        departureCode: "DEP-1-100",
        tourId: 1,
        tourCode: "TOUR-001",
        tourTitle: "Vịnh Hạ Long 3N2Đ",
        durationDays: 3,
        startAt: "2026-10-15T08:00:00Z",
        endAt: "2026-10-18T17:00:00Z",
        capacity: 30,
        bookedSeats: 15,
        checkedInSeats: 10,
        totalBookings: 5,
        status: "OPEN",
        assignmentStatus: "ACCEPTED",
      },
    ],
  },
];

describe("GuideTable Component", () => {
  it("renders guide list with correct table columns and data", () => {
    const onOpenAssignModal = vi.fn();
    const onOpenReassignModal = vi.fn();

    render(
      <GuideTable
        guides={mockGuides}
        loading={false}
        onOpenAssignModal={onOpenAssignModal}
        onOpenReassignModal={onOpenReassignModal}
      />
    );

    expect(screen.getByText("Trần Quốc Hưng")).toBeInTheDocument();
    expect(screen.getByText("0988 776 655")).toBeInTheDocument();
    expect(screen.getByText("guide@example.com")).toBeInTheDocument();
    expect(screen.getByText("4.95")).toBeInTheDocument();
    expect(screen.getByText("SẴN SÀNG DẪN ĐOÀN")).toBeInTheDocument();
    expect(screen.getByText("1 đoàn")).toBeInTheDocument();
  });

  it("triggers assign modal callback on button click", () => {
    const onOpenAssignModal = vi.fn();
    const onOpenReassignModal = vi.fn();

    render(
      <GuideTable
        guides={mockGuides}
        loading={false}
        onOpenAssignModal={onOpenAssignModal}
        onOpenReassignModal={onOpenReassignModal}
      />
    );

    const assignBtn = screen.getByRole("button", { name: /Gán Tour/i });
    fireEvent.click(assignBtn);

    expect(onOpenAssignModal).toHaveBeenCalledWith(mockGuides[0]);
  });

  it("expands row to show assigned tours when clicking expand button", () => {
    const onOpenAssignModal = vi.fn();
    const onOpenReassignModal = vi.fn();

    render(
      <GuideTable
        guides={mockGuides}
        loading={false}
        onOpenAssignModal={onOpenAssignModal}
        onOpenReassignModal={onOpenReassignModal}
      />
    );

    const expandBtn = screen.getByTitle("Xem các tour phụ trách");
    fireEvent.click(expandBtn);

    expect(screen.getByText("Vịnh Hạ Long 3N2Đ")).toBeInTheDocument();
    expect(screen.getByText("DEP-1-100")).toBeInTheDocument();
    expect(screen.getByText("Đã check-in: 10/15 khách")).toBeInTheDocument();
  });
});
