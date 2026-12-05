import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api/client";
import { notificationService } from "../../services/notificationService";

vi.mock("@/lib/api/client", () => ({ apiClient: vi.fn() }));

describe("notificationService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("loads current-user notifications", async () => {
    vi.mocked(apiClient).mockResolvedValue([{ id: 1, message: "Hello" }]);
    const result = await notificationService.list();
    expect(apiClient).toHaveBeenCalledWith("/api/notifications");
    expect(result).toHaveLength(1);
  });

  it("marks a notification as read", async () => {
    vi.mocked(apiClient).mockResolvedValue(null);
    await notificationService.markRead(3);
    expect(apiClient).toHaveBeenCalledWith("/api/notifications/3/read", { method: "PUT" });
  });
});
