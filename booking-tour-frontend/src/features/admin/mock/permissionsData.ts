import type { PermissionRole, PermissionRow } from "../types/admin";

export const permissionRoles: PermissionRole[] = [
  {
    code: "admin",
    name: "Admin",
    count: 24,
    description: "Toàn quyền quản trị hệ thống",
  },
  {
    code: "manager",
    name: "Manager",
    count: 17,
    description: "Quản lý vận hành tour",
  },
  {
    code: "guide",
    name: "Guide",
    count: 8,
    description: "Theo dõi lịch và tour được phân công",
  },
  {
    code: "customer",
    name: "Customer",
    count: 5,
    description: "Đặt tour và quản lý đánh giá cá nhân",
  },
  {
    code: "guest",
    name: "Guest",
    count: 1,
    description: "Chỉ xem nội dung công khai",
  },
];

const modules: PermissionRow[] = [
  {
    module: "Tài khoản người dùng",
    note: "Hồ sơ, vai trò và trạng thái",
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  {
    module: "Danh mục tour",
    note: "Nhóm tour và bộ lọc",
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  {
    module: "Tour du lịch",
    note: "Nội dung và lịch khởi hành",
    create: true,
    read: true,
    update: true,
    delete: false,
  },
  {
    module: "Đơn đặt tour",
    note: "Theo dõi và xử lý booking",
    create: false,
    read: true,
    update: true,
    delete: false,
  },
  {
    module: "Đánh giá & nhận xét",
    note: "Kiểm duyệt nội dung công khai",
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  {
    module: "Báo cáo hệ thống",
    note: "Số liệu vận hành và doanh thu",
    create: false,
    read: true,
    update: false,
    delete: false,
  },
];

export const permissionMatrix: Record<string, PermissionRow[]> = {
  admin: modules,
  manager: modules.map((row) => ({
    ...row,
    create: row.module !== "Đơn đặt tour",
    delete: row.module === "Danh mục tour",
  })),
  guide: modules.map((row) => ({
    ...row,
    create: false,
    update: row.module === "Đánh giá & nhận xét",
    delete: false,
  })),
  customer: modules.map((row) => ({
    ...row,
    create:
      row.module === "Đơn đặt tour" || row.module === "Đánh giá & nhận xét",
    update: false,
    delete: false,
  })),
  guest: modules.map((row) => ({
    ...row,
    create: false,
    read: row.module !== "Báo cáo hệ thống",
    update: false,
    delete: false,
  })),
};
