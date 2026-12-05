"use client";

import Link from "next/link";
import {
  BarChart3,
  Check,
  FolderPlus,
  LockKeyhole,
  MessageSquare,
  Pencil,
  Plus,
  ShieldCheck,
  Star,
  Tags,
  Trash2,
  UserCheck,
  UserPlus,
  UsersRound,
} from "lucide-react";
import type {
  DashboardCategory,
  DashboardReview,
  DashboardStat,
  DashboardUser,
  PermissionRow,
} from "../types/admin";
import { AdminCard, StatusBadge } from "./AdminShell";

const statIcons = {
  users: UsersRound,
  shield: LockKeyhole,
  tags: Tags,
  reviews: MessageSquare,
};

export function DashboardStats({ stats }: { stats: DashboardStat[] }) {
  return (
    <div className="admindek-stats-grid">
      {stats.map((stat) => {
        const Icon = statIcons[stat.icon];
        return (
          <div
            className={`admindek-stat-card stat-${stat.tone}`}
            key={stat.label}
          >
            <div className="admindek-stat-top">
              <div>
                <div className="admindek-stat-label">{stat.label}</div>
                <div className="admindek-stat-value">{stat.value}</div>
              </div>
              <Icon className="admindek-stat-icon" size={29} />
            </div>
            <div className="admindek-stat-bottom">
              <UserCheck size={14} />
              {stat.detail}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function DashboardOverview() {
  return (
    <AdminCard
      title="Tổng Quan Vận Hành & Hoạt Động Hệ Thống"
      icon={<BarChart3 size={19} />}
    >
      <div className="dashboard-box-tools">
        <span className="dashboard-legend legend-blue">
          ● Tài khoản hoạt động
        </span>
        <span className="dashboard-legend legend-green">
          ● Phân quyền an toàn
        </span>
      </div>
      <div className="dashboard-wave-chart">
        <svg
          viewBox="0 0 800 160"
          preserveAspectRatio="none"
          aria-label="Biểu đồ hoạt động hệ thống"
        >
          <defs>
            <linearGradient id="dashboardBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3b82f6" stopOpacity=".35" />
              <stop offset="1" stopColor="#3b82f6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="dashboardGreen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#10b981" stopOpacity=".35" />
              <stop offset="1" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 130C150 60 250 150 400 80S680 100 800 40V160H0Z"
            fill="url(#dashboardBlue)"
          />
          <path
            d="M0 130C150 60 250 150 400 80S680 100 800 40"
            fill="none"
            stroke="#3b82f6"
            strokeWidth="3"
          />
          <path
            d="M0 145C120 110 280 70 420 120S700 60 800 85V160H0Z"
            fill="url(#dashboardGreen)"
          />
          <path
            d="M0 145C120 110 280 70 420 120S700 60 800 85"
            fill="none"
            stroke="#10b981"
            strokeWidth="2.5"
          />
        </svg>
      </div>
      <div className="dashboard-chart-labels">
        {Array.from({ length: 12 }, (_, index) => (
          <span key={index}>T{index + 1}</span>
        ))}
      </div>
    </AdminCard>
  );
}

export function DashboardUsers({ users }: { users: DashboardUser[] }) {
  return (
    <AdminCard
      title="Quản Lý Tài Khoản Người Dùng (User Accounts)"
      description="Tạo mới, chỉnh sửa thông tin, phân vai trò, khóa hoặc xóa tài khoản thành viên trong hệ thống."
      icon={<UsersRound size={19} />}
    >
      <div className="dashboard-section-actions">
        <div className="dashboard-filter-placeholder">
          Tìm theo tên, email, số điện thoại...
        </div>
        <span className="muted">
          Hiển thị: <strong className="text-primary">{users.length}</strong> tài
          khoản
        </span>
        <Link href="/admin/users" className="btn btn-primary btn-sm">
          <UserPlus size={15} /> Thêm Tài Khoản Mới
        </Link>
      </div>
      <div className="admindek-table-responsive">
        <table className="admindek-table dashboard-table">
          <thead>
            <tr>
              <th>Thành Viên & Email</th>
              <th>Vai Trò (Role)</th>
              <th>Thông Tin / Phòng Ban</th>
              <th>Trạng Thái</th>
              <th>Thao Tác</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <div className="table-person">
                    <span className="user-initial">
                      {user.name.split(" ").pop()?.[0]}
                    </span>
                    <div>
                      <strong>{user.name}</strong>
                      <small className="table-subtext">{user.email}</small>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="role-pill">{user.role}</span>
                </td>
                <td className="table-subtext">{user.detail}</td>
                <td>
                  <StatusBadge status={user.status} />
                </td>
                <td>
                  <div className="table-actions">
                    <button className="icon-action" aria-label="Chỉnh sửa">
                      <Pencil size={15} />
                    </button>
                    <button className="icon-action danger" aria-label="Xóa">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminCard>
  );
}

export function DashboardPermissions({
  permissions,
}: {
  permissions: PermissionRow[];
}) {
  return (
    <AdminCard
      title="Phân Quyền Người Dùng & Ma Trận CRUD (Role-Permission Matrix)"
      description="Quản lý quyền thao tác [C] Tạo, [R] Đọc, [U] Sửa, [D] Xóa của từng vai trò qua bảng role_permission."
      icon={<ShieldCheck size={19} />}
    >
      <div className="dashboard-card-action">
        <Link href="/admin/permissions" className="btn btn-primary btn-sm">
          <ShieldCheck size={15} /> Lưu Ma Trận Phân Quyền
        </Link>
      </div>
      <div className="dashboard-role-heading">
        Chọn Vai Trò (Actor) Cần Cấu Hình Quyền:
      </div>
      <div className="admin-role-selector">
        <button className="admin-role-pill active">
          Quản Trị Viên <span className="role-count">24</span>
        </button>
        <button className="admin-role-pill">
          Quản Lý Tour <span className="role-count">17</span>
        </button>
        <button className="admin-role-pill">
          Hướng Dẫn Viên <span className="role-count">8</span>
        </button>
        <button className="admin-role-pill">
          Khách Hàng <span className="role-count">5</span>
        </button>
      </div>
      <div className="dashboard-matrix-toolbar">
        <span>
          ● Đang phân quyền cho vai trò: <strong>Quản Trị Viên</strong>
        </span>
        <div>
          <button className="btn btn-outline btn-sm">
            <Check size={14} /> Bật Toàn Bộ CRUD
          </button>
          <button className="btn btn-outline btn-sm">Bỏ Toàn Bộ</button>
        </div>
      </div>
      <div className="matrix-table-wrap">
        <table className="matrix-table dashboard-matrix">
          <thead>
            <tr>
              <th>Module Nghiệp Vụ</th>
              <th>[C] Create</th>
              <th>[R] Read</th>
              <th>[U] Update</th>
              <th>[D] Delete</th>
              <th>Tóm Tắt Quyền</th>
            </tr>
          </thead>
          <tbody>
            {permissions.map((row) => (
              <tr key={row.module}>
                <td>
                  <strong>{row.module}</strong>
                </td>
                {(["create", "read", "update", "delete"] as const).map(
                  (key) => (
                    <td className="matrix-cell" key={key}>
                      <span
                        className={`matrix-indicator ${row[key] ? "enabled" : "disabled"}`}
                      >
                        {row[key] ? "✓" : "—"}
                      </span>
                    </td>
                  ),
                )}
                <td className="matrix-note">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminCard>
  );
}

export function DashboardCategories({
  categories,
}: {
  categories: DashboardCategory[];
}) {
  return (
    <AdminCard
      title="Quản Lý Danh Mục Tour (Tour Categories)"
      description="Quản lý các danh mục phân loại tour dùng để lọc và phân nhóm trên giao diện khách hàng."
      icon={<Tags size={19} />}
    >
      <div className="dashboard-card-action">
        <Link href="/admin/categories" className="btn btn-secondary btn-sm">
          <FolderPlus size={15} /> Thêm Danh Mục Mới
        </Link>
      </div>
      <div className="admindek-table-responsive">
        <table className="admindek-table dashboard-table">
          <thead>
            <tr>
              <th>Danh Mục & Biểu Tượng</th>
              <th>Mã Code (Slug)</th>
              <th>Mô Tả Phân Loại</th>
              <th>Số Tour</th>
              <th>Nổi Bật</th>
              <th>Trạng Thái</th>
              <th>Thao Tác</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td>
                  <strong>🏷️ {category.name}</strong>
                </td>
                <td>
                  <code>{category.code}</code>
                </td>
                <td className="description-cell">{category.description}</td>
                <td>
                  <strong>{category.tours}</strong>
                </td>
                <td>
                  {category.featured ? (
                    <span className="featured-star">★</span>
                  ) : (
                    "—"
                  )}
                </td>
                <td>
                  <StatusBadge status={category.status} />
                </td>
                <td>
                  <div className="table-actions">
                    <button className="icon-action" aria-label="Chỉnh sửa">
                      <Pencil size={15} />
                    </button>
                    <button className="icon-action danger" aria-label="Xóa">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminCard>
  );
}

export function DashboardReviews({ reviews }: { reviews: DashboardReview[] }) {
  return (
    <AdminCard
      title="Kiểm Duyệt Đánh Giá Khách Hàng (Reviews Moderation)"
      description="Duyệt hiển thị hoặc ẩn các nhận xét của khách hàng trên trang chi tiết tour."
      icon={<Star size={19} />}
    >
      <div className="dashboard-card-action">
        <span className="review-filter-badge">
          <Star size={13} /> Kiểm duyệt nội dung
        </span>
      </div>
      <div className="admindek-table-responsive">
        <table className="admindek-table dashboard-table">
          <thead>
            <tr>
              <th>Khách Hàng & Tour</th>
              <th>Đánh Giá</th>
              <th>Nội Dung Nhận Xét</th>
              <th>Trạng Thái</th>
              <th>Thao Tác</th>
            </tr>
          </thead>
          <tbody>
            {reviews.map((review) => (
              <tr key={review.id}>
                <td>
                  <div className="review-person">
                    <strong>{review.customer}</strong>
                    <span>{review.tour}</span>
                  </div>
                </td>
                <td>
                  <span className="stars">{"★".repeat(review.rating)}</span>
                </td>
                <td className="review-content">“{review.comment}”</td>
                <td>
                  <StatusBadge status={review.status} />
                </td>
                <td>
                  <button className="btn btn-outline btn-sm">
                    {review.status === "approved" ? "Ẩn" : "Duyệt"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminCard>
  );
}
