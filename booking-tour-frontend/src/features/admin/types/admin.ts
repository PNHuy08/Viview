export type AdminRole = "admin" | "manager" | "guide" | "customer" | "guest";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  status: "active" | "blocked";
  joinedDate: string;
  phone?: string;
}

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  tourCount: number;
  status: "active" | "hidden";
  featured?: boolean;
}

export interface PermissionRole {
  code: AdminRole;
  name: string;
  count: number;
  description: string;
}

export interface AdminReview {
  id: string;
  customer: string;
  tour: string;
  rating: number;
  content: string;
  status: "approved" | "pending" | "hidden";
  date: string;
  avatar?: string;
}

export interface PermissionRow {
  module: string;
  note: string;
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
}

export interface DashboardStat {
  label: string;
  value: string;
  detail: string;
  tone: "blue" | "emerald" | "amber" | "teal";
  icon: "users" | "shield" | "tags" | "reviews";
}

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  role: string;
  detail: string;
  status: "active" | "blocked";
}

export interface DashboardCategory {
  id: string;
  name: string;
  code: string;
  description: string;
  tours: number;
  featured: boolean;
  status: "active" | "hidden";
}

export interface DashboardReview {
  id: string;
  customer: string;
  tour: string;
  rating: number;
  comment: string;
  status: "approved" | "pending";
}
