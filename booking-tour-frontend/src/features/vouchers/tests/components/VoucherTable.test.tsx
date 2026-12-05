import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import VoucherTable from "../../components/VoucherTable";
import type { Voucher } from "../../types/voucher";

const NOW = new Date("2026-10-08T05:00:00.000Z");

const percentVoucher: Voucher = {
  id: 1,
  voucherCode: "SUMMER2026",
  tourId: 1,
  discountType: "PERCENT",
  discountPercent: 15,
  discountAmount: null,
  maxDiscount: 1_000_000,
  minOrderAmount: 3_000_000,
  validFrom: "2026-09-01T00:00:00.000Z",
  validTo: "2026-12-31T00:00:00.000Z",
  usageLimit: 200,
  perUserLimit: 2,
  usedCount: 78,
  isActive: true,
};

const pausedFixedVoucher: Voucher = {
  ...percentVoucher,
  id: 2,
  voucherCode: "EARLYBIRD500",
  discountType: "FIXED_AMOUNT",
  discountPercent: null,
  discountAmount: 500_000,
  maxDiscount: null,
  usageLimit: null,
  perUserLimit: null,
  isActive: false,
};

function renderTable(vouchers: Voucher[], overrides: Partial<React.ComponentProps<typeof VoucherTable>> = {}) {
  const handlers = { onEdit: vi.fn(), onToggle: vi.fn(), onDelete: vi.fn() };
  render(
    <VoucherTable
      loading={false}
      vouchers={vouchers}
      startIndex={0}
      filtered={false}
      tourNameOf={(v) => `Tour ${v.tourId}`}
      togglingId={null}
      now={NOW}
      {...handlers}
      {...overrides}
    />,
  );
  return handlers;
}

describe("VoucherTable", () => {
  it("shows the code, discount badge, tour, usage and status", () => {
    renderTable([percentVoucher]);

    expect(screen.getByText("SUMMER2026")).toBeInTheDocument();
    expect(screen.getByText("GIẢM 15%")).toBeInTheDocument();
    expect(screen.getByText("Tour 1")).toBeInTheDocument();
    expect(screen.getByText("78 đã dùng")).toBeInTheDocument();
    expect(screen.getByText("Hạn: 200")).toBeInTheDocument();
    expect(screen.getByText("ĐANG CHẠY")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "39");
    expect(screen.getByText("#1")).toBeInTheDocument();
  });

  it("shows a fixed-amount badge, 'Không giới hạn' and no progress bar without a limit", () => {
    renderTable([pausedFixedVoucher]);

    expect(screen.getByText(`GIẢM ${(500_000).toLocaleString("vi-VN")} Đ`)).toBeInTheDocument();
    expect(screen.getByText("Không giới hạn")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(screen.getByText("TẠM DỪNG")).toBeInTheDocument();
  });

  it("offers pause for an active voucher and resume for a paused one", () => {
    renderTable([percentVoucher, pausedFixedVoucher]);

    expect(screen.getByRole("button", { name: /Tạm dừng mã SUMMER2026/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Kích hoạt lại mã EARLYBIRD500/ })).toBeInTheDocument();
  });

  it("calls the row callbacks", () => {
    const { onEdit, onToggle, onDelete } = renderTable([percentVoucher]);

    fireEvent.click(screen.getByRole("button", { name: /Chỉnh sửa mã SUMMER2026/ }));
    fireEvent.click(screen.getByRole("button", { name: /Tạm dừng mã SUMMER2026/ }));
    fireEvent.click(screen.getByRole("button", { name: /Xóa mã SUMMER2026/ }));

    expect(onEdit).toHaveBeenCalledWith(percentVoucher);
    expect(onToggle).toHaveBeenCalledWith(percentVoucher);
    expect(onDelete).toHaveBeenCalledWith(percentVoucher);
  });

  it("numbers rows from startIndex and disables the toggle while it runs", () => {
    renderTable([percentVoucher], { startIndex: 5, togglingId: 1 });

    expect(screen.getByText("#6")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Tạm dừng mã SUMMER2026/ })).toBeDisabled();
  });

  it("shows the right empty state", () => {
    renderTable([], { filtered: false });
    expect(screen.getByText("Chưa có mã khuyến mãi nào")).toBeInTheDocument();
  });

  it("shows the filtered empty state", () => {
    renderTable([], { filtered: true });
    expect(screen.getByText("Không có mã phù hợp bộ lọc")).toBeInTheDocument();
  });

  it("shows the loading row", () => {
    renderTable([], { loading: true });
    expect(screen.getByText(/Đang tải danh sách mã khuyến mãi/)).toBeInTheDocument();
  });
});
