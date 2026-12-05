import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient, publicApiClient } from "../client";

const envelope = { success: true, status: 200, code: "OK", message: "ok", data: { id: 1 } };

function lastRequest() {
  const [url, init] = vi.mocked(fetch).mock.calls[0];
  return { url: String(url), init: init as RequestInit, headers: (init?.headers ?? {}) as Record<string, string> };
}

describe("api client", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(envelope), { status: 200 })));
  });

  afterEach(() => vi.unstubAllGlobals());

  it("does not set a JSON Content-Type for FormData bodies", async () => {
    const body = new FormData();
    body.append("file", new File(["x"], "a.png", { type: "image/png" }));

    await publicApiClient("/api/users/me/picture", { method: "PUT", body });

    expect(lastRequest().headers["Content-Type"]).toBeUndefined();
    expect(lastRequest().init.body).toBe(body);
  });

  it("keeps the JSON Content-Type for string bodies", async () => {
    await publicApiClient("/api/auth/login", { method: "POST", body: JSON.stringify({ a: 1 }) });

    expect(lastRequest().headers["Content-Type"]).toBe("application/json");
  });

  it("sends the stored access token as a Bearer header", async () => {
    localStorage.setItem("accessToken", "token-123");

    await apiClient("/api/users/me");

    expect(lastRequest().headers.Authorization).toBe("Bearer token-123");
  });
});
