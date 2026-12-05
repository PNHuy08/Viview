import type { UserRole } from "@/types/auth";

/**
 * Returns the default landing route based on user role:
 * - ADMIN -> /admin
 * - TOUR_MANAGER -> /manager/tours
 * - TOUR_GUIDE -> /guide
 * - CUSTOMER / GUEST / other -> /
 */
export function getDefaultRouteByRole(
  role?: UserRole | string | null,
): string {
  const normalizedRole = String(role ?? "CUSTOMER").toUpperCase();

  switch (normalizedRole) {
    case "ADMIN":
      return "/admin";

    case "TOUR_MANAGER":
      return "/manager/tours";

    case "TOUR_GUIDE":
      return "/guide";

    case "CUSTOMER":
    case "GUEST":
    default:
      return "/";
  }
}