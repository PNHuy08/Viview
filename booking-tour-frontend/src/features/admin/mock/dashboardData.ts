import type {
  DashboardCategory,
  DashboardReview,
  DashboardStat,
  DashboardUser,
  PermissionRow,
} from "../types/admin";

export const dashboardStats: DashboardStat[] = [
  {
    label: "Tổng Người Dùng",
    value: "10 Tài Khoản",
    detail: "Quản lý 4 nhóm vai trò hệ thống",
    tone: "blue",
    icon: "users",
  },
  {
    label: "Ma Trận CRUD Role",
    value: "5 Vai Trò",
    detail: "Bảng trung gian role_permission chuẩn hóa",
    tone: "emerald",
    icon: "shield",
  },
  {
    label: "Danh Mục Tour",
    value: "6 Danh Mục",
    detail: "Phân loại 12 tour du lịch toàn quốc",
    tone: "amber",
    icon: "tags",
  },
  {
    label: "Đánh Giá Khách Hàng",
    value: "4 Đánh Giá",
    detail: "100% đã được duyệt nội dung",
    tone: "teal",
    icon: "reviews",
  },
];

export const dashboardUsers: DashboardUser[] = [
  {
    id: "u1",
    name: "Nguyễn Văn Hào",
    email: "customer@example.com",
    role: "Khách Hàng",
    detail: "0912 345 678",
    status: "active",
  },
  {
    id: "u2",
    name: "Trần Quốc Hưng",
    email: "guide@example.com",
    role: "Hướng Dẫn Viên",
    detail: "8 năm kinh nghiệm",
    status: "active",
  },
  {
    id: "u3",
    name: "Nguyễn Thu Hà",
    email: "manager@example.com",
    role: "Quản Lý Tour",
    detail: "Miền Bắc & Miền Trung",
    status: "active",
  },
  {
    id: "u4",
    name: "Admin Quản Trị Viên",
    email: "admin@example.com",
    role: "Quản Trị Viên",
    detail: "1900 6868",
    status: "active",
  },
];

export const dashboardPermissions: PermissionRow[] = [
  {
    module: "Tài Khoản Người Dùng",
    note: "Hồ sơ, vai trò, trạng thái",
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  {
    module: "Danh Mục Tour",
    note: "Nhóm tour và bộ lọc",
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  {
    module: "Tour Du Lịch",
    note: "Nội dung và lịch khởi hành",
    create: true,
    read: true,
    update: true,
    delete: false,
  },
  {
    module: "Đơn Đặt Tour",
    note: "Theo dõi và xử lý booking",
    create: false,
    read: true,
    update: true,
    delete: false,
  },
  {
    module: "Đánh Giá & Nhận Xét",
    note: "Kiểm duyệt nội dung công khai",
    create: true,
    read: true,
    update: true,
    delete: true,
  },
];

export const dashboardCategories: DashboardCategory[] = [
  {
    id: "c1",
    name: "Du lịch biển đảo",
    code: "bien-dao",
    description: "Biển xanh, đảo đẹp và trải nghiệm hải sản.",
    tours: 18,
    featured: true,
    status: "active",
  },
  {
    id: "c2",
    name: "Thiên nhiên & núi rừng",
    code: "thien-nhien",
    description: "Chinh phục núi rừng và cảnh quan hùng vĩ.",
    tours: 12,
    featured: true,
    status: "active",
  },
  {
    id: "c3",
    name: "Văn hóa & lịch sử",
    code: "van-hoa",
    description: "Di sản, ẩm thực và văn hóa địa phương.",
    tours: 9,
    featured: false,
    status: "active",
  },
  {
    id: "c4",
    name: "Nghỉ dưỡng cao cấp",
    code: "nghi-duong",
    description: "Kỳ nghỉ thư giãn tại điểm đến đẳng cấp.",
    tours: 7,
    featured: true,
    status: "active",
  },
];

export const dashboardReviews: DashboardReview[] = [
  {
    id: "r1",
    customer: "Nguyễn Văn Hào",
    tour: "Khám phá Vịnh Hạ Long",
    rating: 5,
    comment:
      "Lịch trình hợp lý, hướng dẫn viên rất nhiệt tình. Cảnh quan tuyệt đẹp.",
    status: "approved",
  },
  {
    id: "r2",
    customer: "Trần Thị Mai",
    tour: "Chinh phục Fansipan & Săn Mây Sa Pa",
    rating: 4,
    comment: "Chuyến đi nhiều trải nghiệm. Phòng nghỉ và đồ ăn khá ổn.",
    status: "pending",
  },
  {
    id: "r3",
    customer: "Lê Hoàng Nam",
    tour: "Đà Nẵng - Hội An - Bà Nà Hills",
    rating: 5,
    comment: "Gia đình tôi đã có kỳ nghỉ tuyệt vời.",
    status: "approved",
  },
  {
    id: "r4",
    customer: "Phạm Minh Tuấn",
    tour: "Thiên đường biển đảo Phú Quốc",
    rating: 4,
    comment: "Trải nghiệm tốt, cần cập nhật rõ hơn thông tin khởi hành.",
    status: "approved",
  },
];
