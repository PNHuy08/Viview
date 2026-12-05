import { describe, expect, it } from "vitest";
import {
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/permissions";

describe("permission helpers", () => {
  it("checks for an exact permission", () => {
    expect(hasPermission(["BOOKING_CREATE"], PERMISSIONS.BOOKING_CREATE)).toBe(true);
    expect(hasPermission(["BOOKING_CREATE"], PERMISSIONS.PAYMENT_CREATE_OWN)).toBe(false);
    expect(hasPermission([], PERMISSIONS.BOOKING_CREATE)).toBe(false);
    expect(hasPermission(undefined, PERMISSIONS.BOOKING_CREATE)).toBe(false);
  });

  it("checks whether any requested permission exists", () => {
    expect(hasAnyPermission(
      ["REVIEW_VIEW"],
      [PERMISSIONS.REVIEW_VIEW, PERMISSIONS.REVIEW_MODERATE],
    )).toBe(true);
    expect(hasAnyPermission(
      ["REVIEW_VIEW"],
      [PERMISSIONS.BOOKING_CREATE, PERMISSIONS.PAYMENT_CREATE_OWN],
    )).toBe(false);
    expect(hasAnyPermission([], [PERMISSIONS.REVIEW_VIEW])).toBe(false);
    expect(hasAnyPermission(undefined, [PERMISSIONS.REVIEW_VIEW])).toBe(false);
  });

  it("requires every requested permission", () => {
    expect(hasAllPermissions(
      ["REVIEW_VIEW", "REVIEW_MODERATE"],
      [PERMISSIONS.REVIEW_VIEW, PERMISSIONS.REVIEW_MODERATE],
    )).toBe(true);
    expect(hasAllPermissions(
      ["REVIEW_VIEW"],
      [PERMISSIONS.REVIEW_VIEW, PERMISSIONS.REVIEW_MODERATE],
    )).toBe(false);
    expect(hasAllPermissions([], [PERMISSIONS.REVIEW_VIEW])).toBe(false);
    expect(hasAllPermissions(undefined, [PERMISSIONS.REVIEW_VIEW])).toBe(false);
    expect(hasAllPermissions(["REVIEW_VIEW"], [])).toBe(false);
  });

  it("uses only the supplied permissions and never infers from role", () => {
    expect(hasPermission([], PERMISSIONS.REVIEW_MODERATE)).toBe(false);
    expect(hasPermission(
      ["BOOKING_CREATE", "BOOKING_VIEW_OWN", "PAYMENT_CREATE_OWN", "REVIEW_CREATE_OWN"],
      PERMISSIONS.REVIEW_MODERATE,
    )).toBe(false);
    expect(hasAllPermissions(
      ["REVIEW_VIEW", "REVIEW_CREATE", "REVIEW_MODERATE", "REVIEW_DELETE"],
      [
        PERMISSIONS.REVIEW_VIEW,
        PERMISSIONS.REVIEW_CREATE,
        PERMISSIONS.REVIEW_MODERATE,
        PERMISSIONS.REVIEW_DELETE,
      ],
    )).toBe(true);
    expect(hasAnyPermission([], [
      PERMISSIONS.REVIEW_VIEW,
      PERMISSIONS.REVIEW_CREATE,
      PERMISSIONS.REVIEW_MODERATE,
      PERMISSIONS.REVIEW_DELETE,
    ])).toBe(false);
  });
});
