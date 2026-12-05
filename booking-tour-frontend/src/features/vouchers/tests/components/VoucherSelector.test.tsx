import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import VoucherSelector from "../../components/customer/VoucherSelector";
import type { VoucherSelection } from "../../hooks/useVoucherSelection";
import type { CustomerVoucher } from "../../types/voucher";
import { buildVoucherItems } from "../../utils/customerVoucherUtils";

function makeVoucher(overrides: Partial<CustomerVoucher> = {}): CustomerVoucher {
  return {
    id: 1,
    voucherCode: "SUMMER2026",
    discountType: "PERCENT",
    discountPercent: 15,
    discountAmount: null,
    maxDiscount: 1_000_000,
    minOrderAmount: 3_000_000,
    validFrom: "2026-09-01T00:00:00.000Z",
    validTo: "2026-12-31T00:00:00.000Z",
    usageLimit: 200,
    usedCount: 78,
    perUserLimit: 3,
    userUsedCount: 1,
    ...overrides,
  };
}

const vouchers = [
  makeVoucher({ id: 1, voucherCode: "A_OK", minOrderAmount: 0 }),
  makeVoucher({ id: 2, voucherCode: "B_OK", minOrderAmount: 0, discountPercent: 5, perUserLimit: null }),
  makeVoucher({ id: 3, voucherCode: "C_NEEDMORE", minOrderAmount: 5_000_000 }),
  makeVoucher({ id: 4, voucherCode: "D_USEDUP", usageLimit: 1, usedCount: 1, minOrderAmount: 0 }),
];

function makeSelection(overrides: Partial<VoucherSelection> = {}): VoucherSelection {
  return {
    items: buildVoucherItems(vouchers, 1_000_000),
    loading: false,
    loadError: null,
    selectedCode: null,
    applied: null,
    busy: false,
    pendingCode: null,
    applyError: null,
    notice: null,
    select: vi.fn(),
    clear: vi.fn(),
    reload: vi.fn(),
    ...overrides,
  };
}

const card = (code: string) => screen.getByRole("radio", { name: new RegExp(`mã ${code}$`) });

describe("VoucherSelector", () => {
  it("renders a radiogroup and shows only the first two vouchers until expanded", () => {
    render(<VoucherSelector selection={makeSelection()} />);

    expect(screen.getByRole("radiogroup")).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    expect(screen.getByText("2 mã khả dụng")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Xem tất cả \(4\)/ }));

    expect(screen.getAllByRole("radio")).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: /Thu gọn/ }));
    expect(screen.getAllByRole("radio")).toHaveLength(2);
  });

  it("fades unavailable vouchers, disables them and says why", () => {
    render(<VoucherSelector selection={makeSelection()} />);
    fireEvent.click(screen.getByRole("button", { name: /Xem tất cả/ }));

    expect(card("A_OK")).toHaveAttribute("aria-disabled", "false");
    expect(card("A_OK").className).not.toMatch(/opacity-50/);

    expect(card("C_NEEDMORE")).toHaveAttribute("aria-disabled", "true");
    expect(card("C_NEEDMORE").className).toMatch(/opacity-50/);
    expect(card("C_NEEDMORE").className).toMatch(/grayscale/);
    expect(within(card("C_NEEDMORE")).getByText(/Mua thêm .* để dùng mã/)).toBeInTheDocument();
    expect(within(card("D_USEDUP")).getByText("Mã đã hết lượt sử dụng")).toBeInTheDocument();
  });

  it("selects an available voucher by click and keyboard, but not an unavailable one", () => {
    const selection = makeSelection();
    render(<VoucherSelector selection={selection} />);
    fireEvent.click(screen.getByRole("button", { name: /Xem tất cả/ }));

    fireEvent.click(card("A_OK"));
    fireEvent.keyDown(card("B_OK"), { key: "Enter" });
    fireEvent.keyDown(card("B_OK"), { key: " " });
    fireEvent.click(card("C_NEEDMORE"));
    fireEvent.keyDown(card("D_USEDUP"), { key: "Enter" });

    expect(selection.select).toHaveBeenCalledTimes(3);
    expect(selection.select).toHaveBeenNthCalledWith(1, "A_OK");
    expect(selection.select).toHaveBeenNthCalledWith(2, "B_OK");
    expect(selection.select).toHaveBeenNthCalledWith(3, "B_OK");
  });

  it("shows the chosen voucher as checked and confirmed, and the badge with the customer's remaining uses", () => {
    render(
      <VoucherSelector
        selection={makeSelection({
          selectedCode: "A_OK",
          applied: { voucherId: 1, voucherCode: "A_OK", subtotal: 1_000_000, discountAmount: 150_000, finalAmount: 850_000 },
        })}
      />,
    );

    expect(card("A_OK")).toHaveAttribute("aria-checked", "true");
    expect(card("B_OK")).toHaveAttribute("aria-checked", "false");
    expect(within(card("A_OK")).getByText("Đã áp dụng")).toBeInTheDocument();
    expect(within(card("A_OK")).getByText("x2")).toBeInTheDocument(); // perUserLimit 3 - used 1
    expect(within(card("B_OK")).queryByText(/^x\d/)).not.toBeInTheDocument(); // no per-customer limit
  });

  it("keeps the chosen voucher visible even when it is beyond the collapsed range", () => {
    // C_NEEDMORE is the third item, so it would be hidden while collapsed.
    render(<VoucherSelector selection={makeSelection({ selectedCode: "C_NEEDMORE" })} />);

    expect(screen.getAllByRole("radio")).toHaveLength(3);
    expect(card("C_NEEDMORE")).toHaveAttribute("aria-checked", "true");
    expect(screen.queryByRole("radio", { name: /mã D_USEDUP$/ })).not.toBeInTheDocument();
  });

  it("shows a spinner on the chosen voucher while it is being applied", () => {
    render(<VoucherSelector selection={makeSelection({ selectedCode: "A_OK", busy: true })} />);

    expect(within(card("A_OK")).getByLabelText("Đang áp dụng")).toBeInTheDocument();
    expect(within(card("A_OK")).queryByText("Đã áp dụng")).not.toBeInTheDocument();
  });

  it("shows skeletons while loading and a friendly text when there are no vouchers", () => {
    const { rerender } = render(<VoucherSelector selection={makeSelection({ loading: true, items: [] })} />);
    expect(screen.getByLabelText("Đang tải mã giảm giá")).toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();

    rerender(<VoucherSelector selection={makeSelection({ items: [] })} />);
    expect(screen.getByText("Tour này hiện chưa có mã giảm giá")).toBeInTheDocument();

    rerender(<VoucherSelector selection={makeSelection({ items: [], loadError: "down" })} />);
    expect(screen.getByText("Không tải được mã giảm giá lúc này.")).toBeInTheDocument();
  });

  it("shows the login hint, the apply error and the auto-clear notice", () => {
    render(
      <VoucherSelector
        selection={makeSelection({
          selectedCode: "A_OK",
          pendingCode: "A_OK",
          applyError: "Mã giảm giá đã hết lượt sử dụng.",
          notice: "Mã X đã bị bỏ chọn vì đơn hàng chưa đạt giá trị tối thiểu.",
        })}
      />,
    );

    expect(screen.getByText("Đăng nhập để áp dụng mã A_OK")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Mã giảm giá đã hết lượt sử dụng.");
    expect(screen.getByRole("status")).toHaveTextContent("Mã X đã bị bỏ chọn");
  });
});
