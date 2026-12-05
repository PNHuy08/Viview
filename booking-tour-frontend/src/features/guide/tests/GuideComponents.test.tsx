import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import GuideQuickActionBar from "../components/GuideQuickActionBar";
import GuideDepartureTable from "../components/GuideDepartureTable";
import CompleteDepartureModal from "../components/CompleteDepartureModal";
import type { GuideDeparture } from "../types/guide";

const mockDeparture: GuideDeparture = {
  departureId: 101,
  departureCode: "DEP-1-101",
  tourId: 1,
  tourCode: "TOUR-001",
  tourTitle: "Khám Phá Vịnh Hạ Long",
  durationDays: 3,
  startAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  endAt: new Date().toISOString(),
  capacity: 25,
  bookedSeats: 2,
  status: "IN_PROGRESS",
};

describe("Tour Guide Components", () => {
  it("renders GuideQuickActionBar when there is an active/due departure", () => {
    const onOpenCompleteModal = vi.fn();
    render(
      <GuideQuickActionBar
        departures={[mockDeparture]}
        onOpenCompleteModal={onOpenCompleteModal}
      />
    );

    expect(screen.getByText("DEP-1-101")).toBeInTheDocument();
    expect(screen.getByText(/Khám Phá Vịnh Hạ Long/i)).toBeInTheDocument();

    const completeBtn = screen.getByRole("button", { name: /Xác Nhận Hoàn Thành/i });
    fireEvent.click(completeBtn);
    expect(onOpenCompleteModal).toHaveBeenCalledWith(mockDeparture);
  });

  it("renders GuideDepartureTable with departure data", () => {
    const onOpenCompleteModal = vi.fn();
    render(
      <GuideDepartureTable
        departures={[mockDeparture]}
        onOpenCompleteModal={onOpenCompleteModal}
      />
    );

    expect(screen.getByText("DEP-1-101")).toBeInTheDocument();
    expect(screen.getByText("2 / 25 Khách")).toBeInTheDocument();
  });

  it("renders CompleteDepartureModal and handles confirm/cancel", () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();

    render(
      <CompleteDepartureModal
        departure={mockDeparture}
        isOpen={true}
        isLoading={false}
        onClose={onClose}
        onConfirm={onConfirm}
      />
    );

    expect(screen.getByText(/Xác Nhận Hoàn Thành Chuyến Đi/i)).toBeInTheDocument();
    expect(screen.getByText("DEP-1-101", { exact: false })).toBeInTheDocument();

    const confirmBtn = screen.getByRole("button", { name: /Xác Nhận Hoàn Thành/i });
    fireEvent.click(confirmBtn);
    expect(onConfirm).toHaveBeenCalled();

    const cancelBtn = screen.getByRole("button", { name: /Hủy Bỏ/i });
    fireEvent.click(cancelBtn);
    expect(onClose).toHaveBeenCalled();
  });
});
