import { describe, expect, it } from "vitest";

import { getDefaultRouteByRole } from "@/lib/auth/roleRedirect";

describe("getDefaultRouteByRole", () => {
  it("redirects ADMIN to /admin", () => {
    expect(getDefaultRouteByRole("ADMIN")).toBe("/admin");
    expect(getDefaultRouteByRole("admin")).toBe("/admin");
  });

  it("redirects TOUR_MANAGER to /manager/tours", () => {
    expect(getDefaultRouteByRole("TOUR_MANAGER")).toBe("/manager/tours");
    expect(getDefaultRouteByRole("tour_manager")).toBe("/manager/tours");
  });

  it("redirects TOUR_GUIDE to /guide", () => {
    expect(getDefaultRouteByRole("TOUR_GUIDE")).toBe("/guide");
    expect(getDefaultRouteByRole("tour_guide")).toBe("/guide");
  });

  it("redirects CUSTOMER and GUEST to /", () => {
    expect(getDefaultRouteByRole("CUSTOMER")).toBe("/");
    expect(getDefaultRouteByRole("customer")).toBe("/");
    expect(getDefaultRouteByRole("GUEST")).toBe("/");
  });

  it("defaults to / when role is undefined or null", () => {
    expect(getDefaultRouteByRole(undefined)).toBe("/");
    expect(getDefaultRouteByRole(null)).toBe("/");
  });
});