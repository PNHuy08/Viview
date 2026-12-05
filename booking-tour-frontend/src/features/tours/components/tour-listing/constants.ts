export const ITEMS_PER_PAGE = 9;

export const REGION_OPTIONS = [
  "Tất cả vùng miền",
  "Miền Bắc",
  "Miền Trung",
  "Miền Nam",
];

export const SEASONS_LIST = [
  { id: 0, label: "Tất cả các mùa", icon: "🗓️", desc: "Quanh năm" },
  { id: 1, label: "Mùa Xuân", icon: "🌸", desc: "Tháng 1 - Tháng 3 (Lễ hội & Sắc hoa)" },
  { id: 2, label: "Mùa Hè", icon: "☀️", desc: "Tháng 4 - Tháng 7 (Biển xanh vẫy gọi)" },
  { id: 3, label: "Mùa Thu", icon: "🍂", desc: "Tháng 8 - Tháng 10 (Mùa vàng & Săn mây)" },
  { id: 4, label: "Mùa Đông", icon: "❄️", desc: "Tháng 11 - Tháng 12 (Nghỉ dưỡng sương mờ)" },
  { id: 5, label: "Quanh năm", icon: "🌐", desc: "Không giới hạn mùa (Từ 01/01 đến 31/12)" },
] as const;

export const CATEGORIES_LIST = [
  { id: 0, label: "Tất cả danh mục", icon: "✨" },
  { id: 1, label: "Du Lịch Biển Đảo", icon: "🏖️" },
  { id: 2, label: "Du Lịch Khám Phá & Trekking", icon: "⛰️" },
  { id: 3, label: "Du Lịch Văn Hóa & Di Sản", icon: "🏛️" },
  { id: 4, label: "Du Lịch Nghỉ Dưỡng & Sinh Thái", icon: "🌿" },
  { id: 5, label: "Du Thuyền Cao Cấp", icon: "🚢" },
  { id: 6, label: "Tour Trải Nghiệm Mạo Hiểm", icon: "🧭" },
] as const;

export const DURATION_OPTIONS = [
  { value: "1day", label: "Trong ngày (1 Ngày)" },
  { value: "2-3days", label: "2 – 3 Ngày" },
  { value: "4plus", label: "4 Ngày trở lên" },
] as const;

export const SORT_OPTIONS = [
  { value: "popular", label: "Được đặt nhiều nhất" },
  { value: "priceAsc", label: "Giá: Thấp đến Cao" },
  { value: "priceDesc", label: "Giá: Cao đến Thấp" },
  { value: "rating", label: "Đánh giá cao nhất" },
  { value: "duration", label: "Thời lượng ngắn nhất" },
] as const;

export type DurationFilter = (typeof DURATION_OPTIONS)[number]["value"];
