import { describe, expect, it } from "vitest";
import { getRoleBadge, isStaffRole } from "../../utils/roleBadge";

describe("getRoleBadge", () => {
  it("shows the Vietnamese role name for ADMIN", () => {
    expect(getRoleBadge("ADMIN", true)).toEqual({ label: "Quản trị viên", tone: "admin" });
  });

  it("shows the role name for tour guide and tour manager", () => {
    expect(getRoleBadge("TOUR_GUIDE", true)).toEqual({ label: "Hướng dẫn viên", tone: "staff" });
    expect(getRoleBadge("TOUR_MANAGER", true)).toEqual({ label: "Quản lý tour", tone: "staff" });
  });

  it("shows ĐÃ XÁC MINH for a verified customer", () => {
    expect(getRoleBadge("CUSTOMER", true)).toEqual({ label: "ĐÃ XÁC MINH", tone: "verified" });
  });

  it("shows nothing for an unverified customer", () => {
    expect(getRoleBadge("CUSTOMER", false)).toBeNull();
  });

  it("shows the role name for staff even when not verified", () => {
    expect(getRoleBadge("ADMIN", false)).toEqual({ label: "Quản trị viên", tone: "admin" });
  });

  it("handles lowercase and missing roles", () => {
    expect(getRoleBadge("admin", true)?.label).toBe("Quản trị viên");
    expect(getRoleBadge(undefined, true)).toEqual({ label: "ĐÃ XÁC MINH", tone: "verified" });
  });
});

describe("isStaffRole", () => {
  it("is true for the three staff roles", () => {
    expect(isStaffRole("ADMIN")).toBe(true);
    expect(isStaffRole("TOUR_GUIDE")).toBe(true);
    expect(isStaffRole("tour_manager")).toBe(true);
  });

  it("is false for customers and missing roles", () => {
    expect(isStaffRole("CUSTOMER")).toBe(false);
    expect(isStaffRole(undefined)).toBe(false);
    expect(isStaffRole(null)).toBe(false);
  });
});
