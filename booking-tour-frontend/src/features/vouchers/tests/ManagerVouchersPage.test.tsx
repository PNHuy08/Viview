import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ManagerVouchersPage from "@/app/manager/vouchers/page";
import { tourManagementService } from "@/features/tours/services/tourManagementService";
import { ApiError } from "@/types/api";
import { voucherService } from "../services/voucherService";
import type { Voucher } from "../types/voucher";

vi.mock("../services/voucherService", () => ({
  voucherService: {
    getVouchersForManager: vi.fn(),
    createVoucher: vi.fn(),
    updateVoucher: vi.fn(),
    toggleStatus: vi.fn(),
    deleteVoucher: vi.fn(),
  },
}));
vi.mock("@/features/tours/services/tourManagementService", () => ({
  tourManagementService: { getTours: vi.fn() },
}));

const DAY = 24 * 60 * 60 * 1000;
const inDays = (days: number) => new Date(Date.now() + days * DAY).toISOString();

function makeVoucher(overrides: Partial<Voucher> = {}): Voucher {
  return {
    id: 1,
    voucherCode: "SUMMER2026",
    tourId: 1,
    discountType: "PERCENT",
    discountPercent: 15,
    discountAmount: null,
    maxDiscount: 1_000_000,
    minOrderAmount: 3_000_000,
    validFrom: inDays(-10),
    validTo: inDays(30),
    usageLimit: 200,
    perUserLimit: 1,
    usedCount: 78,
    isActive: true,
    ...overrides,
  };
}

const running = makeVoucher();
const fixed = makeVoucher({
  id: 2,
  voucherCode: "EARLYBIRD500",
  tourId: 2,
  discountType: "FIXED_AMOUNT",
  discountPercent: null,
  discountAmount: 500_000,
  maxDiscount: null,
  usedCount: 42,
});
const expired = makeVoucher({ id: 3, voucherCode: "FLASHDEAL20", validTo: inDays(-2), usedCount: 12 });

const tours = [
  { id: 1, tourCode: "TOUR-QN-001", title: "Vịnh Hạ Long", price: 3_000_000, durationDays: 3, status: "ACTIVE", category: { id: 1, name: "Biển" } },
  { id: 2, tourCode: "TOUR-LC-001", title: "Fansipan & Sa Pa", price: 2_000_000, durationDays: 2, status: "ACTIVE", category: { id: 2, name: "Núi" } },
];

async function renderLoaded(list: Voucher[] = [running, fixed, expired]) {
  vi.mocked(voucherService.getVouchersForManager).mockResolvedValue(list);
  render(<ManagerVouchersPage />);
  await screen.findByText(list.length > 0 ? list[0].voucherCode : "Chưa có mã khuyến mãi nào");
}

describe("ManagerVouchersPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(tourManagementService.getTours).mockResolvedValue(tours as never);
  });

  it("loads the list with real stats, tour names and the breadcrumb", async () => {
    await renderLoaded();

    expect(screen.getByRole("heading", { name: /Quản Lý Khuyến Mãi & Mã Giảm Giá/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Quản lý tour" })).toHaveAttribute("href", "/manager/tours");
    expect(screen.getByText("2 Mã Đang Chạy")).toBeInTheDocument();
    expect(screen.getByText("3 Mã Voucher")).toBeInTheDocument();
    expect(screen.getByText(/1 tạm dừng \/ hết hạn/)).toBeInTheDocument();
    expect(screen.getByText("EARLYBIRD500")).toBeInTheDocument();
    expect(screen.getAllByText("Vịnh Hạ Long").length).toBeGreaterThan(0);
  });

  it("filters by status and by discount type", async () => {
    await renderLoaded();

    fireEvent.change(screen.getByLabelText("Lọc theo trạng thái"), { target: { value: "EXPIRED" } });
    expect(screen.getByText("FLASHDEAL20")).toBeInTheDocument();
    expect(screen.queryByText("SUMMER2026")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Lọc theo trạng thái"), { target: { value: "ALL" } });
    fireEvent.change(screen.getByLabelText("Lọc theo loại giảm"), { target: { value: "FIXED_AMOUNT" } });
    expect(screen.getByText("EARLYBIRD500")).toBeInTheDocument();
    expect(screen.queryByText("SUMMER2026")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Lọc theo trạng thái"), { target: { value: "PAUSED" } });
    expect(screen.getByText("Không có mã phù hợp bộ lọc")).toBeInTheDocument();
  });

  it("shows an error banner and no rows when the voucher API fails", async () => {
    vi.mocked(voucherService.getVouchersForManager).mockRejectedValue(new ApiError("Không tìm thấy", 404));
    render(<ManagerVouchersPage />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Không tìm thấy");
    expect(screen.getByText("Chưa có mã khuyến mãi nào")).toBeInTheDocument();
  });

  it("still shows vouchers when the tour list fails", async () => {
    vi.mocked(tourManagementService.getTours).mockRejectedValue(new Error("down"));
    await renderLoaded([running]);

    expect(screen.getByText("Tour #1")).toBeInTheDocument();
  });

  it("validates the create form, then creates a voucher and puts it first", async () => {
    await renderLoaded();
    const created = makeVoucher({ id: 10, voucherCode: "NEWCODE", usedCount: 0 });
    vi.mocked(voucherService.createVoucher).mockResolvedValue(created);

    fireEvent.click(screen.getByRole("button", { name: /Tạo Mã Khuyến Mãi Mới/ }));
    const dialog = screen.getByRole("dialog");

    fireEvent.click(within(dialog).getByRole("button", { name: "Tạo Mã" }));
    expect(within(dialog).getByText("Vui lòng nhập mã voucher.")).toBeInTheDocument();
    expect(within(dialog).getByText("Vui lòng nhập phần trăm giảm.")).toBeInTheDocument();
    expect(voucherService.createVoucher).not.toHaveBeenCalled();

    fireEvent.change(within(dialog).getByPlaceholderText("VD: SUMMER2026"), { target: { value: "newcode" } });
    fireEvent.change(within(dialog).getByPlaceholderText("VD: 15"), { target: { value: "10" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Tạo Mã" }));

    await waitFor(() => expect(voucherService.createVoucher).toHaveBeenCalledTimes(1));
    expect(voucherService.createVoucher).toHaveBeenCalledWith(
      expect.objectContaining({
        voucherCode: "NEWCODE",
        tourId: 1,
        discountType: "PERCENT",
        discountPercent: 10,
        maxDiscount: null,
        minOrderAmount: 0,
        usageLimit: null,
        isActive: true,
      }),
    );
    expect(await screen.findByText('Đã tạo mã khuyến mãi "NEWCODE" thành công!')).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("#1").closest("tr")).toHaveTextContent("NEWCODE");
  });

  it("switches the form to a fixed amount and sends no percent", async () => {
    await renderLoaded();
    vi.mocked(voucherService.createVoucher).mockResolvedValue(makeVoucher({ id: 11, voucherCode: "FIX1" }));

    fireEvent.click(screen.getByRole("button", { name: /Tạo Mã Khuyến Mãi Mới/ }));
    const dialog = screen.getByRole("dialog");

    fireEvent.click(within(dialog).getByRole("radio", { name: "Giảm số tiền cố định" }));
    expect(within(dialog).queryByPlaceholderText("VD: 15")).not.toBeInTheDocument();

    fireEvent.change(within(dialog).getByPlaceholderText("VD: SUMMER2026"), { target: { value: "FIX1" } });
    fireEvent.change(within(dialog).getByPlaceholderText("VD: 500000"), { target: { value: "200000" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Tạo Mã" }));

    await waitFor(() => expect(voucherService.createVoucher).toHaveBeenCalled());
    expect(voucherService.createVoucher).toHaveBeenCalledWith(
      expect.objectContaining({ discountType: "FIXED_AMOUNT", discountAmount: 200000, discountPercent: null }),
    );
  });

  it("keeps the modal open and explains a duplicate code", async () => {
    await renderLoaded();
    vi.mocked(voucherService.createVoucher).mockRejectedValue(
      new ApiError("duplicate", 409, "VOUCHER_CODE_EXISTS"),
    );

    fireEvent.click(screen.getByRole("button", { name: /Tạo Mã Khuyến Mãi Mới/ }));
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByPlaceholderText("VD: SUMMER2026"), { target: { value: "summer2026" } });
    fireEvent.change(within(dialog).getByPlaceholderText("VD: 15"), { target: { value: "10" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Tạo Mã" }));

    expect(
      await within(dialog).findByText('Mã "SUMMER2026" đã tồn tại, vui lòng chọn mã khác.'),
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("edits a voucher: pre-filled form, locked code once used, saved values replace the row", async () => {
    await renderLoaded();
    vi.mocked(voucherService.updateVoucher).mockResolvedValue({ ...running, usageLimit: 300 });

    fireEvent.click(screen.getByRole("button", { name: /Chỉnh sửa mã SUMMER2026/ }));
    const dialog = screen.getByRole("dialog");

    const codeInput = within(dialog).getByPlaceholderText("VD: SUMMER2026");
    expect(codeInput).toHaveValue("SUMMER2026");
    expect(codeInput).toBeDisabled();
    expect(within(dialog).getByText("78 lượt")).toBeInTheDocument();

    fireEvent.change(within(dialog).getByPlaceholderText("VD: 200"), { target: { value: "10" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Lưu Thay Đổi" }));
    expect(within(dialog).getByText("Không được nhỏ hơn số lượt đã dùng (78).")).toBeInTheDocument();

    fireEvent.change(within(dialog).getByPlaceholderText("VD: 200"), { target: { value: "300" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Lưu Thay Đổi" }));

    await waitFor(() =>
      expect(voucherService.updateVoucher).toHaveBeenCalledWith(1, expect.objectContaining({ usageLimit: 300 })),
    );
    expect(await screen.findByText('Đã cập nhật mã "SUMMER2026".')).toBeInTheDocument();
    expect(screen.getByText("Hạn: 300")).toBeInTheDocument();
  });

  it("pauses an active voucher and resumes it again", async () => {
    await renderLoaded([running]);
    vi.mocked(voucherService.toggleStatus).mockResolvedValueOnce({ ...running, isActive: false });
    vi.mocked(voucherService.toggleStatus).mockResolvedValueOnce(running);

    // The status filter also has "TẠM DỪNG" / "ĐANG CHẠY" options, so look inside the table only.
    const table = () => within(screen.getByRole("table"));

    fireEvent.click(screen.getByRole("button", { name: /Tạm dừng mã SUMMER2026/ }));
    expect(await screen.findByText('Đã tạm dừng mã "SUMMER2026".')).toBeInTheDocument();
    expect(table().getByText("TẠM DỪNG")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Kích hoạt lại mã SUMMER2026/ }));
    expect(await screen.findByText('Đã kích hoạt lại mã "SUMMER2026".')).toBeInTheDocument();
    expect(table().getByText("ĐANG CHẠY")).toBeInTheDocument();
    expect(voucherService.toggleStatus).toHaveBeenCalledTimes(2);
  });

  it("shows the backend message when pausing fails", async () => {
    await renderLoaded([running]);
    vi.mocked(voucherService.toggleStatus).mockRejectedValue(new ApiError("Không đủ quyền", 403));

    fireEvent.click(screen.getByRole("button", { name: /Tạm dừng mã SUMMER2026/ }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Không đủ quyền");
    expect(within(screen.getByRole("table")).getByText("ĐANG CHẠY")).toBeInTheDocument();
  });

  it("deletes after confirmation, warns about used vouchers, and cancel changes nothing", async () => {
    await renderLoaded();
    vi.mocked(voucherService.deleteVoucher).mockResolvedValue(undefined);

    fireEvent.click(screen.getByRole("button", { name: /Xóa mã SUMMER2026/ }));
    expect(screen.getByText(/Mã này đã được sử dụng 78 lần/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Hủy bỏ" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(voucherService.deleteVoucher).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /Xóa mã SUMMER2026/ }));
    fireEvent.click(screen.getByRole("button", { name: "Xác Nhận Xóa" }));

    await waitFor(() => expect(voucherService.deleteVoucher).toHaveBeenCalledWith(1));
    expect(await screen.findByText('Đã xóa mã "SUMMER2026".')).toBeInTheDocument();
    expect(screen.queryByText("SUMMER2026", { selector: "span" })).not.toBeInTheDocument();
    expect(screen.getByText("2 Mã Voucher")).toBeInTheDocument();
  });

  it("reloads the list with the refresh button", async () => {
    await renderLoaded([running]);
    vi.mocked(voucherService.getVouchersForManager).mockResolvedValue([running, fixed]);

    fireEvent.click(screen.getByRole("button", { name: /Làm Mới/ }));

    expect(await screen.findByText("EARLYBIRD500")).toBeInTheDocument();
    expect(voucherService.getVouchersForManager).toHaveBeenCalledTimes(2);
  });
});
