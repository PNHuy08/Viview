import { serverGet } from "@/lib/api/server";
import type { PageResponse } from "@/types/api";
import type { Tour, TourCard, TourPlace, Departure, TourSearchParams, Season } from "../types/tour";
import { derivePlaceFields } from "../utils/tourPlace";

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === "object" ? (value as UnknownRecord) : {};
}

function asOptionalString(value: unknown) {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function asNumber(value: unknown, fallback = 0) {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : fallback;
}

export const fallbackTourCards: TourCard[] = [
  {
    id: 1,
    tourCode: "TOUR-QN-001",
    title: "Khám Phá Vịnh Hạ Long – Du Thuyền 5 Sao 3N2Đ",
    description: "Trải nghiệm hải trình du thuyền 5 sao đẳng cấp giữa lòng di sản thiên nhiên thế giới Vịnh Hạ Long.",
    price: 3490000,
    durationDays: 3,
    status: "ACTIVE",
    category: { id: 5, name: "Biển đảo" },
    destination: "Quảng Ninh",
    region: "Miền Bắc",
    rating: 4.9,
    reviewsCount: 128,
    tagBadge: "Giá ưu đãi",
    departureDateText: "Khởi hành: 15/10",
    imageUrl: "https://images.unsplash.com/photo-1643029891412-92f9a81a8c16?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 2,
    tourCode: "TOUR-LC-001",
    title: "Chinh Phục Fansipan & Săn Mây Sa Pa 2N1Đ",
    description: "Hành trình chạm tay vào cột mốc Nóc nhà Đông Dương Fansipan hùng vĩ bằng hệ thống cáp treo 3 dây hiện đại.",
    price: 2190000,
    durationDays: 2,
    status: "ACTIVE",
    category: { id: 2, name: "Khám phá" },
    destination: "Lào Cai",
    region: "Miền Bắc",
    rating: 4.8,
    reviewsCount: 95,
    tagBadge: "Giá ưu đãi",
    departureDateText: "Khởi hành: 18/10",
    imageUrl: "https://images.unsplash.com/photo-1741319262968-442c9efd49c7?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 3,
    tourCode: "TOUR-DN-001",
    title: "Đà Nẵng – Hội An – Bà Nà Hills Cầu Vàng 4N3Đ",
    description: "Trải nghiệm tuyệt vời tại thành phố biển: check-in Cầu Vàng Bà Nà Hills, tắm biển Mỹ Khê và phố cổ Hội An.",
    price: 4590000,
    durationDays: 4,
    status: "ACTIVE",
    category: { id: 4, name: "Nghỉ dưỡng" },
    destination: "Đà Nẵng",
    region: "Miền Trung",
    rating: 4.9,
    reviewsCount: 240,
    tagBadge: "Giá ưu đãi",
    departureDateText: "Khởi hành: 22/10",
    imageUrl: "https://images.unsplash.com/photo-1750511232590-b76e256b006f?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 4,
    tourCode: "TOUR-KG-001",
    title: "Thiên Đường Biển Đảo Phú Quốc – Cáp Treo Hòn Thơm 3N2Đ",
    description: "Chuyến nghỉ dưỡng thiên đường tại Đảo Ngọc: trải nghiệm cáp treo Hòn Thơm vượt biển dài nhất thế giới.",
    price: 3990000,
    durationDays: 3,
    status: "ACTIVE",
    category: { id: 1, name: "Biển đảo" },
    destination: "Kiên Giang",
    region: "Miền Nam",
    rating: 4.8,
    reviewsCount: 160,
    tagBadge: "Giá ưu đãi",
    departureDateText: "Khởi hành: 26/10",
    imageUrl: "https://images.unsplash.com/photo-1598552506011-1f4ed1061eb3?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 5,
    tourCode: "TOUR-NB-001",
    title: "Ninh Bình Tràng An – Bái Đính – Hang Múa 1 Ngày",
    description: "Khám phá di sản thế giới kép Tràng An bằng thuyền nan truyền thống xuôi dòng sông Sào Khê qua các hang động.",
    price: 950000,
    durationDays: 1,
    status: "ACTIVE",
    category: { id: 3, name: "Văn hóa" },
    destination: "Ninh Bình",
    region: "Miền Bắc",
    rating: 4.8,
    reviewsCount: 88,
    tagBadge: "Tour bán chạy",
    departureDateText: "Khởi hành: 20/10",
    imageUrl: "https://images.unsplash.com/photo-1778394859134-0e3e4a138973?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 6,
    tourCode: "TOUR-HG-001",
    title: "Hà Giang – Mã Pí Lèng – Đồng Văn Mùa Hoa Tam Giác Mạch 3N2Đ",
    description: "Chinh phục đỉnh đèo hiểm trở Mã Pí Lèng, du thuyền trên hẻm vực Tu Sản sâu nhất Đông Nam Á.",
    price: 3200000,
    durationDays: 3,
    status: "ACTIVE",
    category: { id: 2, name: "Khám phá" },
    destination: "Hà Giang",
    region: "Miền Bắc",
    rating: 4.9,
    reviewsCount: 110,
    tagBadge: "Giá ưu đãi",
    departureDateText: "Khởi hành: 28/10",
    imageUrl: "https://images.unsplash.com/photo-1657445449727-017d2f9f44e7?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 7,
    tourCode: "TOUR-CT-001",
    title: "Khám Phá Sông Nước Miền Tây – Chợ Nổi Cái Răng Cần Thơ 2N1Đ",
    description: "Hòa mình vào văn hóa sông nước Tây Đô: đi xuồng máy mua bán nhộn nhịp tại Chợ Nổi Cái Răng.",
    price: 1850000,
    durationDays: 2,
    status: "ACTIVE",
    category: { id: 4, name: "Sinh thái" },
    destination: "Cần Thơ",
    region: "Miền Nam",
    rating: 4.7,
    reviewsCount: 74,
    tagBadge: "Tour bán chạy",
    departureDateText: "Khởi hành: 17/10",
    imageUrl: "https://images.unsplash.com/photo-1560940318-f1fe50ed8412?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 8,
    tourCode: "TOUR-KH-001",
    title: "Nha Trang Biển Xanh – Lặn Ngắm San Hô Hòn Mun 3N2Đ",
    description: "Kỳ nghỉ biển sôi động: đi cano cao tốc lặn ngắm san hô rực rỡ tại Hòn Mun, tắm bùn khoáng nóng và VinWonders.",
    price: 3650000,
    durationDays: 3,
    status: "ACTIVE",
    category: { id: 1, name: "Biển đảo" },
    destination: "Khánh Hòa",
    region: "Miền Trung",
    rating: 4.8,
    reviewsCount: 142,
    tagBadge: "Tour bán chạy",
    departureDateText: "Khởi hành: 17/10",
    imageUrl: "https://images.unsplash.com/photo-1773209030577-1b8b38c90407?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 9,
    tourCode: "TOUR-BD-001",
    title: "Kỳ Co – Eo Gió – Quy Nhơn Thiên Đường Biển Nắng 3N2Đ",
    description: "Khám phá miền biển ngọc: đắm mình trong làn nước trong vắt tại bãi tắm Kỳ Co, dạo bước cung đường đón gió Eo Gió.",
    price: 3350000,
    durationDays: 3,
    status: "ACTIVE",
    category: { id: 1, name: "Biển đảo" },
    destination: "Bình Định",
    region: "Miền Trung",
    rating: 4.8,
    reviewsCount: 98,
    tagBadge: "Tour bán chạy",
    departureDateText: "Khởi hành: 27/10",
    imageUrl: "https://images.unsplash.com/photo-1679108230114-cacd55ca27da?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 10,
    tourCode: "TOUR-LD-001",
    title: "Đà Lạt Xứ Sở Ngàn Hoa – Check-in Cổng Trời 3N2Đ",
    description: "Hòa mình vào không gian lãng mạn cao nguyên: săn mây Cầu Đất, chinh phục đỉnh Langbiang ngắm trọn suối Vàng.",
    price: 2890000,
    durationDays: 3,
    status: "ACTIVE",
    category: { id: 4, name: "Nghỉ dưỡng" },
    destination: "Lâm Đồng",
    region: "Miền Trung",
    rating: 4.7,
    reviewsCount: 175,
    tagBadge: "Đang mở bán",
    departureDateText: "Khởi hành: 23/10",
    imageUrl: "https://images.unsplash.com/photo-1678099006439-dba9e4d3f9f5?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 11,
    tourCode: "TOUR-HUE-001",
    title: "Cố Đô Huế – Đại Nội & Lăng Tẩm Triều Nguyễn 1 Ngày",
    description: "Hành trình trở về miền di sản Cố đô: tham quan Đại Nội Huế, lăng vua Khải Định và nghe ca Huế trên sông Hương.",
    price: 890000,
    durationDays: 1,
    status: "ACTIVE",
    category: { id: 3, name: "Văn hóa" },
    destination: "Thừa Thiên Huế",
    region: "Miền Trung",
    rating: 4.8,
    reviewsCount: 65,
    tagBadge: "Tour bán chạy",
    departureDateText: "Khởi hành: 16/10",
    imageUrl: "https://images.unsplash.com/photo-1758782964262-0ec1970fb945?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 12,
    tourCode: "TOUR-VT-001",
    title: "Nghỉ Dưỡng Biển Vũng Tàu – Tượng Chúa Kito & Hải Đăng 2N1Đ",
    description: "Chuyến nghỉ dưỡng biển thư thái: tắm biển Bãi Sau, ngắm hoàng hôn tại Hải Đăng cổ và thưởng thức bánh khọt.",
    price: 1650000,
    durationDays: 2,
    status: "ACTIVE",
    category: { id: 1, name: "Biển đảo" },
    destination: "Bà Rịa - Vũng Tàu",
    region: "Miền Nam",
    rating: 4.7,
    reviewsCount: 152,
    tagBadge: "Giá ưu đãi",
    departureDateText: "Khởi hành: 14/10",
    imageUrl: "https://images.unsplash.com/photo-1674240587643-4b261f0dceb6?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 13,
    tourCode: "TOUR-HN-001",
    title: "Khám Phá Hà Nội 36 Phố Phường & Tinh Hoa Văn Hóa 1N",
    description: "Viếng Lăng Bác, tham quan Văn Miếu Quốc Tử Giám, dạo quanh Hồ Hoàn Kiếm và thưởng thức cà phê trứng.",
    price: 950000,
    durationDays: 1,
    status: "ACTIVE",
    category: { id: 3, name: "Văn hóa" },
    destination: "Hà Nội",
    region: "Miền Bắc",
    rating: 4.9,
    reviewsCount: 180,
    tagBadge: "Đang mở bán",
    departureDateText: "Khởi hành: 12/10",
    imageUrl: "https://images.unsplash.com/photo-1699571182671-02a7bf75475d?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 14,
    tourCode: "TOUR-QNA-001",
    title: "Phố Cổ Hội An – Rừng Dừa Bảy Mẫu – Thánh Địa Mỹ Sơn 2N1Đ",
    description: "Dạo bước phố cổ Hội An rực rỡ hoa đăng, đi thuyền thúng múa chèo điêu luyện và chiêm bái tháp Chăm Pa.",
    price: 2250000,
    durationDays: 2,
    status: "ACTIVE",
    category: { id: 3, name: "Văn hóa" },
    destination: "Quảng Nam",
    region: "Miền Trung",
    rating: 4.9,
    reviewsCount: 195,
    tagBadge: "Tour bán chạy",
    departureDateText: "Khởi hành: 19/10",
    imageUrl: "https://images.unsplash.com/photo-1714073619284-b71674885558?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 15,
    tourCode: "TOUR-QB-001",
    title: "Vương Quốc Hang Động: Động Thiên Đường – Phong Nha 3N2Đ",
    description: "Thám hiểm hoàng cung trong lòng đất - Động Thiên Đường dài nhất châu Á với hệ thống thạch nhũ lộng lẫy.",
    price: 3650000,
    durationDays: 3,
    status: "ACTIVE",
    category: { id: 2, name: "Khám phá" },
    destination: "Quảng Bình",
    region: "Miền Trung",
    rating: 4.9,
    reviewsCount: 112,
    tagBadge: "Giá ưu đãi",
    departureDateText: "Khởi hành: 24/10",
    imageUrl: "https://images.unsplash.com/photo-1758298135039-d57e95e53442?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 16,
    tourCode: "TOUR-BT-001",
    title: "Phan Thiết – Mũi Né: Xe Jeep Đồi Cát Bay & Bàu Trắng 2N1Đ",
    description: "Trải nghiệm lái xe địa hình trên đồi cát trắng tinh khôi Bàu Trắng, lội suối Tiên và ngắm hoàng hôn Đồi Cát Bay.",
    price: 1990000,
    durationDays: 2,
    status: "ACTIVE",
    category: { id: 1, name: "Biển đảo" },
    destination: "Bình Thuận",
    region: "Miền Trung",
    rating: 4.7,
    reviewsCount: 86,
    tagBadge: "Giá ưu đãi",
    departureDateText: "Khởi hành: 20/10",
    imageUrl: "https://images.unsplash.com/photo-1759223274782-78dff0920242?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 17,
    tourCode: "TOUR-HCM-001",
    title: "Sài Gòn Năng Động – City Tour Dinh Độc Lập & Du Thuyền Sông 1N",
    description: "Khám phá nhịp sống sôi động: Dinh Độc Lập, Nhà thờ Đức Bà, Bưu điện Trung tâm và ăn tối du thuyền sông Sài Gòn.",
    price: 890000,
    durationDays: 1,
    status: "ACTIVE",
    category: { id: 3, name: "Văn hóa" },
    destination: "TP. Hồ Chí Minh",
    region: "Miền Nam",
    rating: 4.8,
    reviewsCount: 130,
    tagBadge: "Đang mở bán",
    departureDateText: "Khởi hành: 11/10",
    imageUrl: "https://images.unsplash.com/photo-1669161285776-794d73bf481e?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 18,
    tourCode: "TOUR-AG-001",
    title: "An Giang Huyền Bí – Rừng Tràm Trà Sư & Miếu Bà Núi Sam 2N1Đ",
    description: "Khám phá Thất Sơn huyền bí: lướt tắc ráng trên thảm bèo xanh mướt Trà Sư và chiêm bái Miếu Bà Chúa Xứ Núi Sam.",
    price: 1850000,
    durationDays: 2,
    status: "ACTIVE",
    category: { id: 4, name: "Sinh thái" },
    destination: "An Giang",
    region: "Miền Nam",
    rating: 4.7,
    reviewsCount: 79,
    tagBadge: "Tour bán chạy",
    departureDateText: "Khởi hành: 24/10",
    imageUrl: "https://images.unsplash.com/photo-1606302128352-59e32eafa4fe?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 19,
    tourCode: "TOUR-PY-001",
    title: "Phú Yên Xứ Nẫu – Gành Đá Đĩa & Đón Bình Minh Mũi Điện 3N2Đ",
    description: "Chiêm ngưỡng kỳ quan Gành Đá Đĩa tổ ong độc nhất vô nhị, Bãi Xép hoa vàng cỏ xanh và hải đăng Mũi Điện.",
    price: 2950000,
    durationDays: 3,
    status: "ACTIVE",
    category: { id: 1, name: "Biển đảo" },
    destination: "Phú Yên",
    region: "Miền Trung",
    rating: 4.8,
    reviewsCount: 92,
    tagBadge: "Giá ưu đãi",
    departureDateText: "Khởi hành: 21/10",
    imageUrl: "https://images.unsplash.com/photo-1724902830721-6ee2cf8c1f10?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 20,
    tourCode: "TOUR-CB-001",
    title: "Khám Phá Non Nước Cao Bằng – Thác Bản Giốc & Ngườm Ngao 3N2Đ",
    description: "Vẻ đẹp tráng lệ của thác Bản Giốc - ngọn thác tự nhiên lớn nhất Đông Nam Á và động Ngườm Ngao lung linh kỳ ảo.",
    price: 3390000,
    durationDays: 3,
    status: "ACTIVE",
    category: { id: 2, name: "Khám phá" },
    destination: "Cao Bằng",
    region: "Miền Bắc",
    rating: 4.9,
    reviewsCount: 104,
    tagBadge: "Đang mở bán",
    departureDateText: "Khởi hành: 29/10",
    imageUrl: "https://images.unsplash.com/photo-1778381463737-97eb08bd6c17?auto=format&fit=crop&w=1200&q=80",
  },
];

function normalizeTourPlace(raw: unknown): TourPlace | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  return {
    id: asNumber(record.id),
    name: asOptionalString(record.name) ?? "",
    province: asOptionalString(record.province),
    region: asOptionalString(record.region) as TourPlace["region"],
    isActive: record.isActive !== false,
  };
}

function normalizeTourCard(raw: unknown): TourCard {
  const record = asRecord(raw);
  const category = asRecord(record.category);
  const title = asOptionalString(record.title) ?? "Tour";
  const place = normalizeTourPlace(record.place);
  const derived = derivePlaceFields(place);
  const destination = derived.destination ?? asOptionalString(record.destination);
  const region = derived.region ?? asOptionalString(record.region);

  const upcomingDeparturesCount =
    typeof record.upcomingDeparturesCount === "number"
      ? record.upcomingDeparturesCount
      : (record.departuresCount !== undefined ? asNumber(record.departuresCount) : undefined);

  let departureDateText = asOptionalString(record.departureDateText);
  if (!departureDateText) {
    if (upcomingDeparturesCount === 0) {
      departureDateText = "Chưa có chuyến đi";
    } else {
      departureDateText = "Khởi hành hàng tuần";
    }
  }

  return {
    id: asNumber(record.id),
    tourCode: asOptionalString(record.tourCode) ?? "",
    title,
    description: asOptionalString(record.description),
    price: asNumber(record.price),
    durationDays: asNumber(record.durationDays, 1),
    status: asOptionalString(record.status) ?? "ACTIVE",
    category: {
      id: asNumber(category.id, 1),
      name: asOptionalString(category.name) ?? "Khám phá",
      isActive: category.isActive !== false,
    },
    season: record.season && typeof record.season === "object" ? {
      id: asNumber((record.season as any).id),
      name: asOptionalString((record.season as any).name) ?? "",
      startMonth: asNumber((record.season as any).startMonth, 1),
      startDay: asNumber((record.season as any).startDay, 1),
      endMonth: asNumber((record.season as any).endMonth, 12),
      endDay: asNumber((record.season as any).endDay, 31),
    } : undefined,
    imageUrl: asOptionalString(record.imageUrl) ?? "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
    place,
    destination,
    region,
    rating: asNumber(record.rating, 4.8),
    reviewsCount: asNumber(record.reviewsCount, 95),
    tagBadge: asOptionalString(record.tagBadge) ?? "Giá ưu đãi",
    departureDateText,
    upcomingDeparturesCount,
  };
}

function normalizeTour(raw: unknown): Tour {
  const record = asRecord(raw);
  const card = normalizeTourCard(raw);
  const images = Array.isArray(record.images)
    ? record.images.map((img: unknown) => {
      const imgRecord = asRecord(img);
      return {
        id: asNumber(imgRecord.id),
        imageUrl: asOptionalString(imgRecord.imageUrl) ?? "",
        isCover: Boolean(imgRecord.isCover),
        displayOrder: asNumber(imgRecord.displayOrder, 0),
      };
    })
    : [];
  const itinerary = Array.isArray(record.itinerary)
    ? record.itinerary.map((item: unknown) => {
      const itemRecord = asRecord(item);
      return {
        displayOrder: asNumber(itemRecord.displayOrder),
        id: asNumber(itemRecord.id),
        name: asOptionalString(itemRecord.name) ?? "Địa điểm",
        description: asOptionalString(itemRecord.description),
      };
    })
    : [];
  const departures = Array.isArray(record.departures)
    ? record.departures.map(normalizeDeparture)
    : [];

  return {
    ...card,
    images: images.length > 0 ? images : [{ id: 1, imageUrl: card.imageUrl || "" }],
    itinerary,
    departures,
  };
}

function normalizeDeparture(raw: unknown): Departure {
  const record = asRecord(raw);
  return {
    id: asNumber(record.id),
    capacity: asNumber(record.capacity, 25),
    startAt: asOptionalString(record.startAt) ?? "",
    endAt: asOptionalString(record.endAt),
    status: asOptionalString(record.status) ?? "OPEN",
  };
}

function toList<T>(data: T[] | PageResponse<T>) {
  return Array.isArray(data) ? data : data.content;
}

export async function getTours(params: TourSearchParams = {}): Promise<TourCard[]> {
  try {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") query.set(key, String(value));
    });

    const data = await serverGet<unknown[] | PageResponse<unknown>>(
      `/api/tours${query.size ? `?${query.toString()}` : ""}`,
    );
    const list = toList(data);
    return Array.isArray(list) ? list.map(normalizeTourCard) : [];
  } catch {
    let tours = fallbackTourCards;
    if (params.categoryId) {
      const catId = Number(params.categoryId);
      tours = tours.filter((t) => t.category?.id === catId);
    }
    if (params.seasonId) {
      const sId = Number(params.seasonId);
      tours = tours.filter((t) => t.season?.id === sId);
    }
    if (params.keyword) {
      const q = params.keyword.toLowerCase();
      tours = tours.filter((t) => t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q) || t.destination?.toLowerCase().includes(q));
    }
    return tours;
  }
}

export async function getTour(id: number): Promise<Tour> {
  try {
    return normalizeTour(await serverGet<unknown>(`/api/tours/${id}`));
  } catch {
    const fallback = fallbackTourCards.find((t) => t.id === id) ?? fallbackTourCards[0];
    return {
      ...fallback,
      images: [{ id: 1, imageUrl: fallback.imageUrl || "" }],
      itinerary: [
        { id: 1, displayOrder: 1, name: "Ngày 1: Khởi hành & Tham quan", description: "Tập trung tại điểm hẹn, khởi hành đến điểm đến và nhận phòng khách sạn." },
        { id: 2, displayOrder: 2, name: "Ngày 2: Khám phá trọn vẹn", description: "Trải nghiệm các danh lam thắng cảnh tiêu biểu và ẩm thực địa phương." },
        { id: 3, displayOrder: 3, name: "Ngày 3: Mua sắm & Trở về", description: "Tự do mua sắm đặc sản làm quà, trả phòng và trở về điểm đón ban đầu." },
      ],
      departures: [],
    };
  }
}

export async function getDepartures(tourId: number): Promise<Departure[]> {
  try {
    const data = await serverGet<unknown[] | PageResponse<unknown>>(`/api/tours/${tourId}/departures`);
    return toList(data).map(normalizeDeparture);
  } catch {
    return [];
  }
}

export async function getSeasons(): Promise<Season[]> {
  try {
    const data = await serverGet<Season[]>("/api/seasons");
    return Array.isArray(data) ? data : [];
  } catch {
    return [
      { id: 1, name: "Mùa Xuân - Lễ Hội & Sắc Hoa", startMonth: 1, startDay: 1, endMonth: 3, endDay: 31 },
      { id: 2, name: "Mùa Hè - Biển Xanh Vẫy Gọi", startMonth: 4, startDay: 1, endMonth: 7, endDay: 31 },
      { id: 3, name: "Mùa Thu - Mùa Vàng & Săn Mây", startMonth: 8, startDay: 1, endMonth: 10, endDay: 31 },
      { id: 4, name: "Mùa Đông - Nghỉ Dưỡng Sương Mờ", startMonth: 11, startDay: 1, endMonth: 12, endDay: 31 },
    ];
  }
}

export async function getRelatedTours(categoryId?: number, currentTourId?: number): Promise<TourCard[]> {
  try {
    const allTours = await getTours(categoryId ? { categoryId } : {});
    const combined = [...allTours, ...fallbackTourCards].filter((t) => t.id !== currentTourId);

    const uniqueMap = new Map<number, TourCard>();
    for (const tour of combined) {
      if (!uniqueMap.has(tour.id)) {
        uniqueMap.set(tour.id, tour);
      }
    }
    return Array.from(uniqueMap.values()).slice(0, 3);
  } catch {
    return fallbackTourCards.filter((t) => t.id !== currentTourId).slice(0, 3);
  }
}

