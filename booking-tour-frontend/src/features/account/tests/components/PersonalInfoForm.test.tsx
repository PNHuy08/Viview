import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { authSession } from "@/lib/auth/session";
import PersonalInfoForm from "../../components/PersonalInfoForm";
import { accountService } from "../../services/accountService";
import type { AccountProfile } from "../../types/account";

vi.mock("../../services/accountService", () => ({
  accountService: { updateProfile: vi.fn(), changeEmail: vi.fn(), me: vi.fn() },
}));

const profile: AccountProfile = {
  id: 1,
  fullName: "Nguyễn Văn Hào",
  email: "hao@example.com",
  phone: "0912345678",
  dateOfBirth: "1995-08-15",
  gender: "MALE",
  personalId: "079095012345",
  address: "Số 123 Đường Lê Lợi",
  picture: null,
  role: "CUSTOMER",
  verified: true,
};

function setup(overrides: Partial<AccountProfile> = {}) {
  const user = userEvent.setup();
  const onProfileChange = vi.fn();
  render(<PersonalInfoForm profile={{ ...profile, ...overrides }} onProfileChange={onProfileChange} />);
  return { user, onProfileChange };
}

const field = (label: RegExp | string) => screen.getByLabelText(label);
const saveButton = () => screen.getByRole("button", { name: /Lưu Thay Đổi/ });

async function changeEmailTo(user: ReturnType<typeof userEvent.setup>, email: string) {
  await user.clear(field(/Địa chỉ Email/));
  await user.type(field(/Địa chỉ Email/), email);
}

describe("PersonalInfoForm", () => {
  beforeEach(() => vi.clearAllMocks());

  it("prefills every field from the profile", () => {
    setup();
    expect(field(/Họ và tên/)).toHaveValue("Nguyễn Văn Hào");
    expect(field(/Địa chỉ Email/)).toHaveValue("hao@example.com");
    expect(field(/Số điện thoại/)).toHaveValue("0912345678");
    expect(field("Ngày sinh")).toHaveValue("1995-08-15");
    expect(field("Giới tính")).toHaveValue("MALE");
    expect(field(/Số CCCD/)).toHaveValue("079095012345");
    expect(field("Địa chỉ liên hệ")).toHaveValue("Số 123 Đường Lê Lợi");
  });

  it("shows the verified chip only for verified accounts", () => {
    const { unmount } = render(<PersonalInfoForm profile={profile} onProfileChange={vi.fn()} />);
    expect(screen.getByText("ĐÃ XÁC MINH")).toBeInTheDocument();
    unmount();
    render(<PersonalInfoForm profile={{ ...profile, verified: false }} onProfileChange={vi.fn()} />);
    expect(screen.queryByText("ĐÃ XÁC MINH")).not.toBeInTheDocument();
  });

  it("saves trimmed values, sends null for cleared optional fields and updates the session", async () => {
    const updated = { ...profile, fullName: "Nguyễn A", personalId: null, address: null };
    vi.mocked(accountService.updateProfile).mockResolvedValue(updated);
    const { user, onProfileChange } = setup();

    await user.clear(field(/Họ và tên/));
    await user.type(field(/Họ và tên/), "  Nguyễn A  ");
    await user.clear(field(/Số CCCD/));
    await user.clear(field("Địa chỉ liên hệ"));
    await user.click(saveButton());

    expect(accountService.updateProfile).toHaveBeenCalledWith({
      fullName: "Nguyễn A",
      phone: "0912345678",
      dateOfBirth: "1995-08-15",
      gender: "MALE",
      personalId: null,
      address: null,
    });
    expect(onProfileChange).toHaveBeenCalledWith(updated);
    expect(authSession.user()?.fullName).toBe("Nguyễn A");
    expect(await screen.findByRole("status")).toHaveTextContent("Thông tin cá nhân đã được cập nhật.");
    expect(accountService.changeEmail).not.toHaveBeenCalled();
  });

  it("shows the backend message when saving fails", async () => {
    vi.mocked(accountService.updateProfile).mockRejectedValue(new Error("Số CCCD đã được sử dụng"));
    const { user, onProfileChange } = setup();
    await user.click(saveButton());

    expect(await screen.findByRole("alert")).toHaveTextContent("Số CCCD đã được sử dụng");
    expect(onProfileChange).not.toHaveBeenCalled();
  });

  it("restores the saved values with 'Khôi Phục'", async () => {
    const { user } = setup();
    await user.clear(field(/Họ và tên/));
    await user.type(field(/Họ và tên/), "Someone Else");
    await user.click(screen.getByRole("button", { name: "Khôi Phục" }));

    expect(field(/Họ và tên/)).toHaveValue("Nguyễn Văn Hào");
  });

  describe("changing the email", () => {
    it("asks for the password, changes the email, keeps the session and reloads the profile", async () => {
      const refreshed = { ...profile, email: "new@example.com" };
      vi.mocked(accountService.updateProfile).mockResolvedValue(profile);
      vi.mocked(accountService.changeEmail).mockResolvedValue({ accessToken: "new-access", refreshToken: "new-refresh" });
      vi.mocked(accountService.me).mockResolvedValue(refreshed);
      const { user, onProfileChange } = setup();

      await changeEmailTo(user, "new@example.com");
      await user.click(saveButton());

      const dialog = await screen.findByRole("dialog", { name: "Xác nhận đổi email" });
      expect(dialog).toHaveTextContent("new@example.com");
      await user.type(within(dialog).getByLabelText("Mật khẩu hiện tại"), "Password@123");
      await user.click(within(dialog).getByRole("button", { name: "Xác nhận" }));

      expect(accountService.changeEmail).toHaveBeenCalledWith({ email: "new@example.com", password: "Password@123" });
      expect(authSession.accessToken()).toBe("new-access");
      expect(accountService.me).toHaveBeenCalled();
      expect(onProfileChange).toHaveBeenLastCalledWith(refreshed);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(await screen.findByRole("status")).toHaveTextContent("email đã được cập nhật");
    });

    it("keeps the dialog open and shows the error when the password is wrong", async () => {
      vi.mocked(accountService.updateProfile).mockResolvedValue(profile);
      vi.mocked(accountService.changeEmail).mockRejectedValue(new Error("Mật khẩu hiện tại không đúng"));
      const { user } = setup();

      await changeEmailTo(user, "new@example.com");
      await user.click(saveButton());
      const dialog = await screen.findByRole("dialog", { name: "Xác nhận đổi email" });
      await user.type(within(dialog).getByLabelText("Mật khẩu hiện tại"), "wrong");
      await user.click(within(dialog).getByRole("button", { name: "Xác nhận" }));

      expect(await within(dialog).findByRole("alert")).toHaveTextContent("Mật khẩu hiện tại không đúng");
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(accountService.me).not.toHaveBeenCalled();
    });

    it("puts the old email back when the change is cancelled", async () => {
      vi.mocked(accountService.updateProfile).mockResolvedValue(profile);
      const { user } = setup();

      await changeEmailTo(user, "new@example.com");
      await user.click(saveButton());
      const dialog = await screen.findByRole("dialog", { name: "Xác nhận đổi email" });
      await user.click(within(dialog).getByRole("button", { name: "Huỷ" }));

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(field(/Địa chỉ Email/)).toHaveValue("hao@example.com");
      expect(screen.getByRole("status")).toHaveTextContent("Email chưa được thay đổi");
      expect(accountService.changeEmail).not.toHaveBeenCalled();
    });
  });
});
