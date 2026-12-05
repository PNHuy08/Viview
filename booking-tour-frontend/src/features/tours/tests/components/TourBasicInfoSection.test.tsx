import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import TourBasicInfoSection from "../../components/tour-form/TourBasicInfoSection";

function renderSection(overrides: Partial<React.ComponentProps<typeof TourBasicInfoSection>> = {}) {
  const onDurationDaysChange = vi.fn();
  render(
    <TourBasicInfoSection
      title=""
      price={100}
      description=""
      categoryId=""
      status="ACTIVE"
      categories={[]}
      isEdit={false}
      durationDays=""
      onDurationDaysChange={onDurationDaysChange}
      onTitleChange={vi.fn()}
      onPriceChange={vi.fn()}
      onDescriptionChange={vi.fn()}
      onCategoryIdChange={vi.fn()}
      onStatusChange={vi.fn()}
      {...overrides}
    />
  );
  return { onDurationDaysChange };
}

describe("TourBasicInfoSection duration", () => {
  it("offers 1-7 days with a placeholder and no default on create", () => {
    const { onDurationDaysChange } = renderSection();
    const select = screen.getByLabelText("Số ngày của tour") as HTMLSelectElement;

    expect(select.disabled).toBe(false);
    expect(select.value).toBe("");
    expect(screen.getByRole("option", { name: "-- Chọn số ngày --" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "1 Ngày (Trong ngày)" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "7 Ngày 6 Đêm" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: /^8 Ngày/ })).toBeNull();
    expect(screen.getByText(/hãy tạo tour mới/)).toBeTruthy();

    fireEvent.change(select, { target: { value: "3" } });
    expect(onDurationDaysChange).toHaveBeenCalledWith(3);
  });

  it("is disabled with the lock hint when editing", () => {
    renderSection({ isEdit: true, durationDays: 4 });
    const select = screen.getByLabelText("Số ngày của tour") as HTMLSelectElement;

    expect(select.disabled).toBe(true);
    expect(select.value).toBe("4");
    expect(screen.getByText(/Số ngày đã cố định khi tạo tour/)).toBeTruthy();
  });

  it("still shows a stored duration above 7 days when editing", () => {
    renderSection({ isEdit: true, durationDays: 9 });

    expect((screen.getByLabelText("Số ngày của tour") as HTMLSelectElement).value).toBe("9");
  });
});
