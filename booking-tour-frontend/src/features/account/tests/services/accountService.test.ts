import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api/client";
import { accountService } from "../../services/accountService";

vi.mock("@/lib/api/client", () => ({ apiClient: vi.fn() }));

describe("accountService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("loads the authenticated profile from the documented endpoint", async () => {
    vi.mocked(apiClient).mockResolvedValue({ id: 1, fullName: "User", email: "user@example.com" });
    await accountService.me();
    expect(apiClient).toHaveBeenCalledWith("/api/users/me");
  });

  it("updates profile through PUT /api/users/me", async () => {
    const payload = {
      fullName: "New Name",
      phone: "0901234567",
      dateOfBirth: "1995-08-15",
      gender: "MALE" as const,
      personalId: "079095012345",
      address: "HCMC",
    };
    vi.mocked(apiClient).mockResolvedValue({ id: 1, ...payload, email: "user@example.com" });
    await accountService.updateProfile(payload);
    expect(apiClient).toHaveBeenCalledWith("/api/users/me", { method: "PUT", body: JSON.stringify(payload) });
  });

  it("uploads the picture as multipart FormData field 'file'", async () => {
    const file = new File(["x"], "a.png", { type: "image/png" });
    vi.mocked(apiClient).mockResolvedValue({ id: 1, picture: "https://cdn.example.com/a.png" });

    await accountService.uploadPicture(file);

    const [path, init] = vi.mocked(apiClient).mock.calls[0];
    expect(path).toBe("/api/users/me/picture");
    expect(init?.method).toBe("PUT");
    expect((init?.body as FormData).get("file")).toBe(file);
  });

  it("changes email with the confirming password", async () => {
    vi.mocked(apiClient).mockResolvedValue({ accessToken: "a", refreshToken: "r" });
    const payload = { email: "new@example.com", password: "Password@123" };
    await accountService.changeEmail(payload);
    expect(apiClient).toHaveBeenCalledWith("/api/users/me/email", { method: "PUT", body: JSON.stringify(payload) });
  });

  it("requests a password verification code", async () => {
    vi.mocked(apiClient).mockResolvedValue({ expiresInSeconds: 600, resendAfterSeconds: 60 });
    await accountService.sendPasswordCode();
    expect(apiClient).toHaveBeenCalledWith("/api/users/me/password/verification-code", { method: "POST" });
  });

  it("changes the password with the code, current and new passwords", async () => {
    vi.mocked(apiClient).mockResolvedValue(null);
    const payload = {
      verificationCode: "123456",
      currentPassword: "Old@1234",
      newPassword: "New@12345",
      confirmNewPassword: "New@12345",
    };
    await accountService.changePassword(payload);
    expect(apiClient).toHaveBeenCalledWith("/api/users/me/password", { method: "PUT", body: JSON.stringify(payload) });
  });
});
