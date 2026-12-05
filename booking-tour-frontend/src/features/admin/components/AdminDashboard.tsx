import Link from "next/link";
import { FolderPlus, Plus } from "lucide-react";
import {
  dashboardCategories,
  dashboardPermissions,
  dashboardReviews,
  dashboardStats,
  dashboardUsers,
} from "../mock/dashboardData";
import { AdminPageHeader } from "./AdminShell";
import {
  DashboardCategories,
  DashboardOverview,
  DashboardPermissions,
  DashboardReviews,
  DashboardStats,
  DashboardUsers,
} from "./AdminDashboardSections";

export default function AdminDashboard() {
  return (
    <main className="admindek-content">
      <AdminPageHeader
        title="Bảng Quản Trị Hệ Thống (Admin Console)"
        breadcrumb="Quản lý người dùng, phân quyền & danh mục"
        actions={
          <>
            <Link href="/admin/users" className="btn btn-primary btn-sm">
              <Plus size={15} /> + Thêm Người Dùng
            </Link>
            <Link href="/admin/categories" className="btn btn-secondary btn-sm">
              <FolderPlus size={15} /> + Thêm Danh Mục
            </Link>
          </>
        }
      />
      <DashboardStats stats={dashboardStats} />
      <DashboardOverview />
      <DashboardUsers users={dashboardUsers} />
      <DashboardPermissions permissions={dashboardPermissions} />
      <DashboardCategories categories={dashboardCategories} />
      <DashboardReviews reviews={dashboardReviews} />
    </main>
  );
}
