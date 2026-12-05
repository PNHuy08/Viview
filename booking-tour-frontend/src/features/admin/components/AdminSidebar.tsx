"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Circle,
  LayoutDashboard,
  RefreshCw,
  Settings,
  ShieldCheck,
  Star,
  Tags,
CreditCard,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { authSession } from "@/lib/auth/session";
import { PERMISSIONS, type Permission } from "@/lib/auth/permissions";

interface NavigationItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge: string;
  tone: string;
  permission?: Permission;
}

interface NavigationGroup {
  title: string;
  items: NavigationItem[];
}

const navigationGroups: NavigationGroup[] = [
  {
    title: "Tổng Quan & Hệ Thống",
    items: [
      {
        href: "/admin",
        label: "Bảng Điều Khiển",
        icon: LayoutDashboard,
        badge: "Live",
        tone: "blue",
      },
    ],
  },
  {
    title: "Tài Khoản & Phân Quyền",
    items: [
      {
        href: "/admin/users",
        label: "Quản Lý Tài Khoản",
        icon: UsersRound,
        badge: "10 Users",
        tone: "emerald",
        permission: PERMISSIONS.USERS_VIEW,
      },
      {
        href: "/admin/permissions",
        label: "Phân Quyền & CRUD",
        icon: ShieldCheck,
        badge: "5 Roles",
        tone: "amber",
        permission: PERMISSIONS.ROLES_VIEW,
      },
    ],
  },
  {
    title: "Sản Phẩm & Nội Dung",
    items: [
      {
        href: "/admin/categories",
        label: "Danh Mục Tour",
        icon: Tags,
        badge: "6 Nhóm",
        tone: "blue",
        permission: PERMISSIONS.CATEGORIES_VIEW,
      },
      {
        href: "/admin/reviews",
        label: "Kiểm Duyệt Đánh Giá",
        icon: Star,
        badge: "Duyệt",
        tone: "emerald",
        permission: PERMISSIONS.REVIEWS_VIEW,
      },
    ],
  },
   {
    title: "NHÓM QUẢN LÝ VẬN HÀNH",
    items: [
      {
        href: "/admin/payments",
        label: "Quản Lý Thanh Toán",
        icon: CreditCard,
        badge: "Thanh Toán",
        tone: "emerald",
      },

    ],
  },
];

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const visibleGroups = navigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => !item.permission || authSession.hasPermission(item.permission),
      ),
    }))
    .filter((group) => group.items.length > 0);
  return (
    <>
      <div
        className={`admindek-sidebar-overlay ${isOpen ? "active" : ""}`}
        onClick={onClose}
      />
      <aside className={`admindek-sidebar ${isOpen ? "active" : ""}`}>
        <div className="admindek-sidebar-header">
          <Link href="/" className="admindek-brand" onClick={onClose}>
            <span className="admindek-brand-icon">
              <ShieldCheck size={20} />
            </span>
            <span className="admindek-brand-text">
              <span>BookingTour</span>
              <small>ADMIN CONSOLE</small>
            </span>
          </Link>
        </div>
        <div className="admindek-sidebar-user">
          <div className="admindek-sidebar-avatar">AQ</div>
          <div className="admindek-sidebar-user-info">
            <span className="admindek-sidebar-name">Admin Quản Trị Viên</span>
            <span className="admindek-sidebar-role">
              <Circle size={8} fill="currentColor" /> Super Admin
            </span>
          </div>
        </div>
        <nav className="admindek-nav-body">
          {visibleGroups.map((group) => (
            <div key={group.title}>
              <div className="admindek-section-title">{group.title}</div>
              <ul className="admindek-nav-list">
                {group.items.map(({ href, label, icon: Icon, badge, tone }) => (
                  <li className="admindek-nav-item" key={href}>
                    <Link
                      href={href}
                      onClick={onClose}
                      className={`admindek-nav-link ${pathname === href ? "active" : ""}`}
                    >
                      <span className="admindek-nav-link-left">
                        <Icon size={17} />
                        {label}
                      </span>
                      <span className={`admindek-nav-badge badge-${tone}`}>
                        {badge}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="admindek-section-title">Hệ Thống & Dữ Liệu</div>
          <ul className="admindek-nav-list">
            <li className="admindek-nav-item">
              <button
                className="admindek-nav-link admin-nav-button"
                onClick={() => window.location.reload()}
              >
                <span className="admindek-nav-link-left">
                  <RefreshCw size={17} />
                  Đồng Bộ Dữ Liệu
                </span>
              </button>
            </li>
            <li className="admindek-nav-item">
              <Link href="/admin" className="admindek-nav-link">
                <span className="admindek-nav-link-left">
                  <Settings size={17} />
                  Cài Đặt Hồ Sơ
                </span>
              </Link>
            </li>
          </ul>
        </nav>
        <div className="admindek-sidebar-footer">
          <button
            type="button"
            className="btn btn-danger-outline btn-block btn-sm"
            onClick={() => (window.location.href = "/login")}
          >
            Đăng xuất Admin
          </button>
        </div>
      </aside>
    </>
  );
}
