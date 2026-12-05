export type RoleBadgeTone = "verified" | "admin" | "staff";

export interface RoleBadge {
  label: string;
  tone: RoleBadgeTone;
}

const STAFF_ROLES = ["ADMIN", "TOUR_GUIDE", "TOUR_MANAGER"];

const STAFF_LABELS: Record<string, string> = {
  ADMIN: "Quản trị viên",
  TOUR_GUIDE: "Hướng dẫn viên",
  TOUR_MANAGER: "Quản lý tour",
};

function normalize(role?: string | null) {
  return String(role ?? "").toUpperCase();
}

export function isStaffRole(role?: string | null) {
  return STAFF_ROLES.includes(normalize(role));
}

/** Pill shown under the user's name: role name for staff, "ĐÃ XÁC MINH" for verified customers. */
export function getRoleBadge(role: string | null | undefined, verified: boolean): RoleBadge | null {
  const key = normalize(role);
  if (isStaffRole(key)) {
    return { label: STAFF_LABELS[key], tone: key === "ADMIN" ? "admin" : "staff" };
  }
  return verified ? { label: "ĐÃ XÁC MINH", tone: "verified" } : null;
}
