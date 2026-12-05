import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { authSession } from "@/lib/auth/session";
import ChangePasswordDialog from "../../components/ChangePasswordDialog";
import { accountService } from "../../services/accountService";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("../../services/accountService", () => ({
  accountService: { sendPasswordCode: vi.fn(), changePassword: vi.fn() },
}));

const CODE_RESPONSE = { expiresInSeconds: 600, resendAfterSeconds: 60 };

function setup() {
  const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
  const onClose = vi.fn();
  render(<ChangePasswordDialog open email="hao@example.com" onClose={onClose} />);
  return { user, onClose };
}

const submitButton = () => screen.getByRole("button", { name: "Đổi mật khẩu" });

async function requestCode(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Gửi mã xác minh" }));
  await screen.findByText(/đã được gửi tới/);
}

async function fillForm(
  user: ReturnType<typeof userEvent.setup>,
  { code = "123456", current = "Old@1234", next = "New@12345", confirm = "New@12345" } = {},
) {
  await user.type(screen.getByLabelText("Mã xác minh"), code);
  await user.type(screen.getByLabelText("Mật khẩu hiện tại"), current);
  await user.type(screen.getByLabelText("Mật khẩu mới"), next);
  await user.type(screen.getByLabelText("Xác nhận mật khẩu mới"), confirm);
}

function tick(seconds: number) {
  for (let i = 0; i < seconds; i++) {
    act(() => {
      vi.advanceTimersByTime(1000);
    });
  }
}

describe("ChangePasswordDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.mocked(accountService.sendPasswordCode).mockResolvedValue(CODE_RESPONSE);
  });

  afterEach(() => vi.useRealTimers());

  it("starts with the masked email and the submit button disabled", () => {
    setup();
    expect(screen.getByText("ha***@example.com")).toBeInTheDocument();
    expect(submitButton()).toBeDisabled();
  });

  it("requests a code, shows where it went and enables submit", async () => {
    const { user } = setup();
    await requestCode(user);

    expect(accountService.sendPasswordCode).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/hiệu lực 10 phút/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Gửi lại mã (60s)" })).toBeDisabled();
    expect(submitButton()).toBeEnabled();
  });

  it("counts down and re-enables resending after 60 seconds", async () => {
    const { user } = setup();
    await requestCode(user);

    tick(3);
    expect(screen.getByRole("button", { name: "Gửi lại mã (57s)" })).toBeDisabled();

    tick(57);
    expect(screen.getByRole("button", { name: "Gửi lại mã" })).toBeEnabled();
  });

  it("shows the backend message when the code request is refused", async () => {
    vi.mocked(accountService.sendPasswordCode).mockRejectedValue(new Error("Vui lòng đợi trước khi gửi lại mã"));
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Gửi mã xác minh" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Vui lòng đợi");
    expect(submitButton()).toBeDisabled();
  });

  it("refuses mismatched new passwords without calling the API", async () => {
    const { user } = setup();
    await requestCode(user);
    await fillForm(user, { confirm: "Different@1" });
    await user.click(submitButton());

    expect(await screen.findByRole("alert")).toHaveTextContent("Mật khẩu xác nhận không khớp.");
    expect(accountService.changePassword).not.toHaveBeenCalled();
  });

  it("changes the password, clears the session and goes to login", async () => {
    vi.mocked(accountService.changePassword).mockResolvedValue(null);
    authSession.saveTokens("access", "refresh");
    const { user } = setup();
    await requestCode(user);
    await fillForm(user);
    await user.click(submitButton());

    expect(accountService.changePassword).toHaveBeenCalledWith({
      verificationCode: "123456",
      currentPassword: "Old@1234",
      newPassword: "New@12345",
      confirmNewPassword: "New@12345",
    });
    expect(authSession.accessToken()).toBeNull();
    expect(replace).toHaveBeenCalledWith("/login?reason=password-changed");
  });

  it("keeps the session and shows the backend error when the change fails", async () => {
    vi.mocked(accountService.changePassword).mockRejectedValue(new Error("Mã xác minh không hợp lệ"));
    authSession.saveTokens("access", "refresh");
    const { user } = setup();
    await requestCode(user);
    await fillForm(user);
    await user.click(submitButton());

    expect(await screen.findByRole("alert")).toHaveTextContent("Mã xác minh không hợp lệ");
    expect(authSession.accessToken()).toBe("access");
    expect(replace).not.toHaveBeenCalled();
    expect(submitButton()).toBeEnabled();
  });

  it("closes from the cancel button", async () => {
    const { user, onClose } = setup();
    await user.click(screen.getByRole("button", { name: "Huỷ" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
