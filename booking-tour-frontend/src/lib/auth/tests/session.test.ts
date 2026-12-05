import { beforeEach, describe, expect, it } from "vitest";
import { authSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";

const manager = {
  id: 7,
  fullName: "Nguyễn Thu Hà",
  email: "manager.ha@tourbooking.vn",
  role: "TOUR_MANAGER",
  permissions: [PERMISSIONS.REVIEW_VIEW],
};

describe("authSession.setUser", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("keeps stored permissions when a profile response has none (same account)", () => {
    authSession.setUser(manager);

    // shape of GET /api/users/me: no `permissions` field
    authSession.setUser({ id: 7, fullName: "Hà N.", email: manager.email, role: "TOUR_MANAGER" });

    expect(authSession.user()?.fullName).toBe("Hà N.");
    expect(authSession.hasPermission(PERMISSIONS.REVIEW_VIEW)).toBe(true);
  });

  it("replaces permissions when the new user supplies them", () => {
    authSession.setUser(manager);
    authSession.setUser({ ...manager, permissions: [PERMISSIONS.BOOKING_VIEW_OWN] });

    expect(authSession.hasPermission(PERMISSIONS.BOOKING_VIEW_OWN)).toBe(true);
    expect(authSession.hasPermission(PERMISSIONS.REVIEW_VIEW)).toBe(false);
  });

  it("does not carry permissions over to a different account", () => {
    authSession.setUser(manager);
    authSession.setUser({ id: 8, fullName: "Khách", email: "guest@example.com", role: "CUSTOMER" });

    expect(authSession.user()?.permissions).toEqual([]);
  });
});
