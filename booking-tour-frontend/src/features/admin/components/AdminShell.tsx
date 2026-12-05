"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";

export function AdminShell({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="admindek-app">
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="admindek-main-wrapper">
        <AdminHeader
          onMenuClick={() => setSidebarOpen(true)}
          onClose={() => setSidebarOpen(false)}
        />
        {children}
      </div>
    </div>
  );
}

export function AdminPageHeader({
  title,
  breadcrumb,
  actions,
}: {
  title: string;
  breadcrumb: string;
  actions?: ReactNode;
}) {
  return (
    <div className="admindek-page-header">
      <div className="admindek-page-title-wrap">
        <h1>{title}</h1>
        <div className="admindek-breadcrumb">
          <Link href="/">Trang chủ</Link>
          <span>/</span>
          <Link href="/admin">Admin</Link>
          <span>/</span>
          <span>{breadcrumb}</span>
        </div>
      </div>
      {actions && <div className="admindek-page-actions">{actions}</div>}
    </div>
  );
}

export function AdminCard({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="admindek-card">
      <div className="admindek-card-header">
        <div className="admindek-card-title">
          {icon}
          <div>
            <h3>{title}</h3>
            {description && <p>{description}</p>}
          </div>
        </div>
      </div>
      {children}
    </section>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = {
    active: "Hoạt động",
    blocked: "Đã khóa",
    approved: "Đã duyệt",
    pending: "Chờ duyệt",
    hidden: "Đã ẩn",
  };
  return (
    <span className={`admin-status status-${status}`}>
      {labels[status] ?? status}
    </span>
  );
}
