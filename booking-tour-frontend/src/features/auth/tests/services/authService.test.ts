import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient, publicApiClient } from "@/lib/api/client";
import { authService } from "../../services/authService";

vi.mock("@/lib/api/client", () => ({
  apiClient: vi.fn(),
  publicApiClient: vi.fn(),
}));

describe("authService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("uses the documented login endpoint", async () => {
    vi.mocked(publicApiClient).mockResolvedValue({ accessToken: "a", refreshToken: "r" });

    await authService.login({ email: "user@example.com", password: "Password@123" });

    expect(publicApiClient).toHaveBeenCalledWith("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "user@example.com", password: "Password@123" }),
    });
  });

  it("uses the documented current-user endpoint", async () => {
    vi.mocked(apiClient).mockResolvedValue({ id: 1, fullName: "User", email: "user@example.com" });

    await authService.getCurrentUser();

    expect(apiClient).toHaveBeenCalledWith("/api/users/me");
  });

  it("uses the documented verify-email endpoint", async () => {
    vi.mocked(publicApiClient).mockResolvedValue({
      accessToken: "a",
      refreshToken: "r",
      user: { id: 1, email: "user@example.com", fullName: "User", role: "CUSTOMER" },
    });

    const result = await authService.verifyEmail("test-token");

    expect(publicApiClient).toHaveBeenCalledWith("/api/auth/verify-email?token=test-token", {
      method: "GET",
    });
    expect(result.accessToken).toBe("a");
  });

  describe("logout", () => {
    it("posts the refresh token and clears the session", async () => {
      localStorage.setItem("accessToken", "a");
      localStorage.setItem("refreshToken", "r");
      vi.mocked(publicApiClient).mockResolvedValue(null);

      await authService.logout();

      expect(publicApiClient).toHaveBeenCalledWith("/api/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refreshToken: "r" }),
      });
      expect(localStorage.getItem("accessToken")).toBeNull();
      expect(localStorage.getItem("refreshToken")).toBeNull();
    });

    it("still clears the session when the request fails", async () => {
      localStorage.setItem("accessToken", "a");
      localStorage.setItem("refreshToken", "r");
      vi.mocked(publicApiClient).mockRejectedValue(new Error("network"));

      await expect(authService.logout()).resolves.toBeUndefined();

      expect(localStorage.getItem("accessToken")).toBeNull();
      expect(localStorage.getItem("refreshToken")).toBeNull();
    });

    it("makes no request without a refresh token but still clears the session", async () => {
      localStorage.setItem("accessToken", "a");

      await authService.logout();

      expect(publicApiClient).not.toHaveBeenCalled();
      expect(localStorage.getItem("accessToken")).toBeNull();
    });
  });
});
