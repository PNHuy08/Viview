import { beforeEach, describe, expect, it } from "vitest";
import { authSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";

describe("authSession permissions", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("persists permissions received in the user response", () => {
    authSession.save({
      accessToken: "access",
      refreshToken: "refresh",
      user: {
        id: 1,
        fullName: "Customer",
        email: "customer@example.com",
        role: "CUSTOMER",
        permissions: ["BOOKING_CREATE", "REVIEW_CREATE_OWN"],
      },
    });

    expect(authSession.user()?.permissions).toEqual(["BOOKING_CREATE", "REVIEW_CREATE_OWN"]);
  });

  it("normalizes missing or invalid permissions to an empty array", () => {
    authSession.setUser({
      id: 1,
      fullName: "Admin",
      email: "admin@example.com",
      role: "ADMIN",
    });

    expect(authSession.user()?.permissions).toEqual([]);
  });

  it("checks permissions from the stored user session", () => {
    authSession.setUser({
      id: 1,
      fullName: "Manager",
      email: "manager@example.com",
      role: "TOUR_MANAGER",
      permissions: [PERMISSIONS.REVIEW_VIEW, PERMISSIONS.REVIEW_MODERATE],
    });

    expect(authSession.hasPermission(PERMISSIONS.REVIEW_MODERATE)).toBe(true);
    expect(authSession.hasAnyPermission([
      PERMISSIONS.REVIEW_DELETE,
      PERMISSIONS.REVIEW_VIEW,
    ])).toBe(true);
    expect(authSession.hasAllPermissions([
      PERMISSIONS.REVIEW_VIEW,
      PERMISSIONS.REVIEW_MODERATE,
    ])).toBe(true);
    expect(authSession.hasPermission(PERMISSIONS.REVIEW_DELETE)).toBe(false);
  });
});
