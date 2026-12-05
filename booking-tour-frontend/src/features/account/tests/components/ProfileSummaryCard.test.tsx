import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { authService } from "@/features/auth/services/authService";
import { authSession } from "@/lib/auth/session";
import ProfileSummaryCard from "../../components/ProfileSummaryCard";
import { accountService } from "../../services/accountService";
import type { AccountProfile } from "../../types/account";

const replace = vi.fn();
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace, refresh }) }));
vi.mock("@/features/auth/services/authService", () => ({ authService: { logout: vi.fn() } }));
vi.mock("../../services/accountService", () => ({ accountService: { uploadPicture: vi.fn() } }));

const baseProfile: AccountProfile = {
  id: 1,
  fullName: "Nguyễn Văn Hào",
  email: "hao@example.com",
  phone: "0912345678",
  dateOfBirth: null,
  gender: null,
  personalId: null,
  address: null,
  picture: null,
  role: "CUSTOMER",
  verified: true,
};

function renderCard(overrides: Partial<AccountProfile> = {}, tripCount: number | null = 3) {
  const handlers = { onProfileChange: vi.fn(), onOpenChangePassword: vi.fn() };
  render(<ProfileSummaryCard profile={{ ...baseProfile, ...overrides }} tripCount={tripCount} {...handlers} />);
  return handlers;
}

const fileInput = () => document.querySelector('input[type="file"]') as HTMLInputElement;
const png = () => new File(["x"], "a.png", { type: "image/png" });

describe("ProfileSummaryCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    URL.createObjectURL = vi.fn(() => "blob:preview");
    URL.revokeObjectURL = vi.fn();
  });

  describe("customer", () => {
    it("shows the verified pill, trip count and 'Xem Tour Của Tôi'", () => {
      renderCard();
      expect(screen.getByText("ĐÃ XÁC MINH")).toBeInTheDocument();
      expect(screen.getByText("Chuyến đi đã đặt:")).toBeInTheDocument();
      expect(screen.getByText("3 chuyến")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Xem Tour Của Tôi/ })).toHaveAttribute("href", "/bookings");
    });

    it("hides the trip row when the count is unavailable but keeps the button", () => {
      renderCard({}, null);
      expect(screen.queryByText("Chuyến đi đã đặt:")).not.toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Xem Tour Của Tôi/ })).toBeInTheDocument();
    });

    it("shows no pill for an unverified customer", () => {
      renderCard({ verified: false });
      expect(screen.queryByText("ĐÃ XÁC MINH")).not.toBeInTheDocument();
    });
  });

  describe.each([
    ["ADMIN", "Quản trị viên"],
    ["TOUR_GUIDE", "Hướng dẫn viên"],
    ["TOUR_MANAGER", "Quản lý tour"],
  ] as const)("%s", (role, label) => {
    it("shows the role name and hides customer-only parts", () => {
      renderCard({ role });
      expect(screen.getByText(label)).toBeInTheDocument();
      expect(screen.queryByText("ĐÃ XÁC MINH")).not.toBeInTheDocument();
      expect(screen.queryByText("Chuyến đi đã đặt:")).not.toBeInTheDocument();
      expect(screen.queryByRole("link", { name: /Xem Tour Của Tôi/ })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Đổi Mật Khẩu/ })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Đăng Xuất/ })).toBeInTheDocument();
    });
  });

  it("opens the change-password dialog", async () => {
    const handlers = renderCard();
    await userEvent.click(screen.getByRole("button", { name: /Đổi Mật Khẩu/ }));
    expect(handlers.onOpenChangePassword).toHaveBeenCalledTimes(1);
  });

  it("logs out through the server and goes to /login", async () => {
    renderCard();
    await userEvent.click(screen.getByRole("button", { name: /Đăng Xuất/ }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/login"));
    expect(authService.logout).toHaveBeenCalled();
  });

  describe("picture upload", () => {
    it("uploads a valid image, updates the profile and the stored session user", async () => {
      const updated = { ...baseProfile, picture: "https://cdn.example.com/a.png" };
      vi.mocked(accountService.uploadPicture).mockResolvedValue(updated);
      const handlers = renderCard();
      const file = png();

      await userEvent.setup().upload(fileInput(), file);

      await waitFor(() => expect(handlers.onProfileChange).toHaveBeenCalledWith(updated));
      expect(accountService.uploadPicture).toHaveBeenCalledWith(file);
      expect(authSession.user()?.picture).toBe(updated.picture);
    });

    it("rejects a non-JPG/PNG file without calling the API", async () => {
      renderCard();
      const file = new File(["x"], "a.txt", { type: "text/plain" });

      await userEvent.setup({ applyAccept: false }).upload(fileInput(), file);

      expect(await screen.findByRole("alert")).toHaveTextContent("JPG hoặc PNG");
      expect(accountService.uploadPicture).not.toHaveBeenCalled();
    });

    it("rejects an image larger than 2 MB", async () => {
      renderCard();
      const big = new File([new Uint8Array(2 * 1024 * 1024 + 1)], "big.png", { type: "image/png" });

      await userEvent.setup().upload(fileInput(), big);

      expect(await screen.findByRole("alert")).toHaveTextContent("2 MB");
      expect(accountService.uploadPicture).not.toHaveBeenCalled();
    });

    it("shows the backend message when the upload fails", async () => {
      vi.mocked(accountService.uploadPicture).mockRejectedValue(new Error("Ảnh không hợp lệ"));
      const handlers = renderCard();

      await userEvent.setup().upload(fileInput(), png());

      expect(await screen.findByRole("alert")).toHaveTextContent("Ảnh không hợp lệ");
      expect(handlers.onProfileChange).not.toHaveBeenCalled();
    });
  });
});
