import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import TourSeasonScheduleSection from "../../components/tour-form/TourSeasonScheduleSection";
import type { Season } from "../../types/tour";

const summer: Season = {
  id: 2,
  name: "Mùa Hè - Biển Xanh Vẫy Gọi",
  startMonth: 4,
  startDay: 1,
  endMonth: 7,
  endDay: 31,
  rangeText: "Tháng 4 - Tháng 7 (Từ 01/04 đến 31/07)",
};

const yearRound: Season = {
  id: 5,
  name: "Quanh Năm / Không giới hạn mùa",
  startMonth: 1,
  startDay: 1,
  endMonth: 12,
  endDay: 31,
  rangeText: "Tháng 1 - Tháng 12 (Từ 01/01 đến 31/12)",
};

const seasons = [summer, yearRound];

describe("TourSeasonScheduleSection", () => {
  it("shows only the season name in each option (the range lives in the badge)", () => {
    render(
      <TourSeasonScheduleSection
        seasons={seasons}
        seasonId={2}
        selectedSeason={summer}
        onSeasonChange={vi.fn()}
      />
    );

    expect(screen.getByRole("option", { name: "☀️ Mùa Hè - Biển Xanh Vẫy Gọi" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: /Tháng 4/ })).toBeNull();
    expect(screen.getByText("Tháng 4 - Tháng 7 (Từ 01/04 đến 31/07)")).toBeTruthy();
  });

  it("offers the year-round season and shows its badge when selected", () => {
    render(
      <TourSeasonScheduleSection
        seasons={seasons}
        seasonId={5}
        selectedSeason={yearRound}
        onSeasonChange={vi.fn()}
      />
    );

    expect(screen.getByRole("option", { name: "🌐 Quanh Năm / Không giới hạn mùa" })).toBeTruthy();
    expect(screen.getByText("Cả năm (Từ 01/01 đến 31/12)")).toBeTruthy();
    expect((screen.getByRole("combobox") as HTMLSelectElement).value).toBe("5");
  });

  it("reports the chosen season", () => {
    const onSeasonChange = vi.fn();
    render(
      <TourSeasonScheduleSection
        seasons={seasons}
        seasonId={5}
        selectedSeason={yearRound}
        onSeasonChange={onSeasonChange}
      />
    );

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "2" } });

    expect(onSeasonChange).toHaveBeenCalledWith("2");
  });

  it("has no schedule box, duration select or edit-mode note", () => {
    render(
      <TourSeasonScheduleSection
        seasons={seasons}
        seasonId={2}
        selectedSeason={summer}
        isEdit
        onSeasonChange={vi.fn()}
      />
    );

    expect(screen.queryByText(/Lịch Trình & Thời Lượng Tour/)).toBeNull();
    expect(screen.queryByText(/Thời Lượng Mỗi Chuyến/)).toBeNull();
    expect(screen.queryByText(/không chỉnh sửa tại đây/)).toBeNull();
    expect(screen.getAllByRole("combobox")).toHaveLength(1);
  });

  it("disables the select and shows the error when the seasons could not be loaded", () => {
    render(
      <TourSeasonScheduleSection
        seasons={[]}
        seasonId=""
        seasonsError="Không tải được danh sách mùa."
        onSeasonChange={vi.fn()}
      />
    );

    expect((screen.getByRole("combobox") as HTMLSelectElement).disabled).toBe(true);
    expect(screen.getByText("Không tải được danh sách mùa.")).toBeTruthy();
  });
});
