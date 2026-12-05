import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import TourLocationSection from "../../components/tour-form/TourLocationSection";
import type { DestinationPlace } from "@/features/places/types/place";

const places: DestinationPlace[] = [
  {
    id: 1,
    name: "Kỳ Co",
    description: "",
    province: "Bình Định",
    region: "MIỀN TRUNG",
    tourCount: 2,
    status: "OPEN",
  },
  {
    id: 2,
    name: "Vịnh Hạ Long",
    description: "",
    province: "Quảng Ninh",
    region: "MIỀN BẮC",
    tourCount: 0,
    status: "OPEN",
  },
  {
    id: 3,
    name: "Đảo Cũ",
    description: "",
    province: "Kiên Giang",
    region: "MIỀN NAM",
    tourCount: 1,
    status: "HIDDEN",
  },
];

describe("TourLocationSection", () => {
  it("has no region field and no free-text option", () => {
    render(<TourLocationSection places={places} selectedPlaceId="" onSelectPlace={vi.fn()} />);

    expect(screen.queryByText(/Vùng Miền/)).toBeNull();
    expect(screen.queryByText(/Nhập khác/)).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getAllByRole("combobox")).toHaveLength(1);
  });

  it("lists active places with province and region, and hides hidden places", () => {
    render(<TourLocationSection places={places} selectedPlaceId="" onSelectPlace={vi.fn()} />);

    expect(screen.getByRole("option", { name: "📍 Kỳ Co — Bình Định · Miền Trung" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "📍 Vịnh Hạ Long — Quảng Ninh · Miền Bắc" })).toBeTruthy();
    expect(screen.queryByText(/Đảo Cũ/)).toBeNull();
  });

  it("keeps the tour's current hidden place selectable, marked as hidden", () => {
    render(
      <TourLocationSection
        places={places}
        selectedPlaceId="3"
        currentPlaceId="3"
        onSelectPlace={vi.fn()}
      />
    );

    expect(
      screen.getByRole("option", { name: "📍 Đảo Cũ — Kiên Giang · Miền Nam (Đang ẩn)" })
    ).toBeTruthy();
    expect(screen.getByText(/Địa điểm này đang ẩn/)).toBeTruthy();
  });

  it("links only the selected place and reports changes", () => {
    const onSelectPlace = vi.fn();
    render(<TourLocationSection places={places} selectedPlaceId="" onSelectPlace={onSelectPlace} />);

    expect(screen.queryByText(/Liên kết với/)).toBeNull();

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "2" } });
    expect(onSelectPlace).toHaveBeenCalledWith("2");
  });

  it("shows the linked place tag for the selected place", () => {
    render(<TourLocationSection places={places} selectedPlaceId="1" onSelectPlace={vi.fn()} />);

    expect(screen.getByText(/Liên kết với/).textContent).toContain("Kỳ Co");
  });
});
