import { getCategories } from "@/features/tours/services/categoryService";
import type { ExploreTheme, ExploreRegion } from "../types/explore";

function resolveIconForCategory(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes("biển") || lower.includes("đảo")) return "Umbrella";
  if (lower.includes("khám phá") || lower.includes("trekking") || lower.includes("núi")) return "Mountain";
  if (lower.includes("văn hóa") || lower.includes("di sản") || lower.includes("lịch sử")) return "Landmark";
  if (lower.includes("ẩm thực") || lower.includes("món ngon")) return "Utensils";
  if (lower.includes("nghỉ dưỡng") || lower.includes("sinh thái")) return "Palmtree";
  if (lower.includes("du thuyền") || lower.includes("tàu")) return "Ship";
  if (lower.includes("gia đình") || lower.includes("nhóm")) return "Users";
  if (lower.includes("mạo hiểm")) return "Compass";
  return "Compass";
}

export const exploreService = {
  async getThemes(): Promise<ExploreTheme[]> {
    try {
      const categories = await getCategories();
      if (categories && categories.length > 0) {
        return categories.map((cat) => ({
          id: String(cat.id),
          name: cat.name,
          iconName: resolveIconForCategory(cat.name),
          href: `/tours?categoryId=${cat.id}`,
        }));
      }
    } catch {
      // Fallback to actual database seeded categories
    }

    return [
      {
        id: "1",
        name: "Du Lịch Biển Đảo",
        iconName: "Umbrella",
        href: "/tours?categoryId=1",
      },
      {
        id: "2",
        name: "Du Lịch Khám Phá & Trekking",
        iconName: "Mountain",
        href: "/tours?categoryId=2",
      },
      {
        id: "3",
        name: "Du Lịch Văn Hóa & Di Sản",
        iconName: "Landmark",
        href: "/tours?categoryId=3",
      },
      {
        id: "4",
        name: "Du Lịch Nghỉ Dưỡng & Sinh Thái",
        iconName: "Palmtree",
        href: "/tours?categoryId=4",
      },
      {
        id: "5",
        name: "Du Thuyền Cao Cấp",
        iconName: "Ship",
        href: "/tours?categoryId=5",
      },
      {
        id: "6",
        name: "Tour Trải Nghiệm Mạo Hiểm",
        iconName: "Compass",
        href: "/tours?categoryId=6",
      },
    ];
  },

  getRegions(): ExploreRegion[] {
    return [
      {
        id: "north",
        title: "Du Lịch Miền Bắc",
        description: "Kỳ quan núi non hùng vĩ và trầm tích ngàn năm lịch sử",
        allToursHref: "/tours?keyword=Miền+Bắc",
        destinations: [
          {
            id: 1,
            name: "Vịnh Hạ Long",
            subTitle: "Kỳ quan thiên nhiên thế giới & du thuyền",
            imageUrl: "https://images.unsplash.com/photo-1528127269322-539801943592?w=800&auto=format&fit=crop&q=80",
            href: "/tours?keyword=Hạ+Long",
          },
          {
            id: 2,
            name: "Sa Pa – Fansipan",
            subTitle: "Chinh phục nóc nhà Đông Dương & săn mây",
            imageUrl: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&auto=format&fit=crop&q=80",
            href: "/tours?keyword=Sa+Pa",
          },
          {
            id: 3,
            name: "Tràng An – Ninh Bình",
            subTitle: "Quần thể danh thắng di sản thế giới",
            imageUrl: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&auto=format&fit=crop&q=80",
            href: "/tours?keyword=Ninh+Bình",
          },
          {
            id: 4,
            name: "Hà Giang Hùng Vĩ",
            subTitle: "Cung đường đèo Mã Pí Lèng & sông Nho Quế",
            imageUrl: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&auto=format&fit=crop&q=80",
            href: "/tours?keyword=Hà+Giang",
          },
        ],
      },
      {
        id: "central",
        title: "Du Lịch Miền Trung",
        description: "Con đường di sản thế giới cùng những bãi biển trong vắt",
        allToursHref: "/tours?keyword=Miền+Trung",
        destinations: [
          {
            id: 5,
            name: "Đà Nẵng – Cầu Vàng",
            subTitle: "Thành phố đáng sống & biển Mỹ Khê",
            imageUrl: "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=800&auto=format&fit=crop&q=80",
            href: "/tours?keyword=Đà+Nẵng",
          },
          {
            id: 6,
            name: "Phố Cổ Hội An",
            subTitle: "Di sản văn hóa lung linh đèn lồng",
            imageUrl: "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&auto=format&fit=crop&q=80",
            href: "/tours?keyword=Hội+An",
          },
          {
            id: 7,
            name: "Biển Nha Trang",
            subTitle: "Vịnh biển thiên đường & lặn ngắm san hô",
            imageUrl: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop&q=80",
            href: "/tours?keyword=Nha+Trang",
          },
          {
            id: 8,
            name: "Cố Đô Huế",
            subTitle: "Quần thể di tích đại nội & sông Hương",
            imageUrl: "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&auto=format&fit=crop&q=80",
            href: "/tours?keyword=Huế",
          },
        ],
      },
      {
        id: "south",
        title: "Du Lịch Miền Nam & Biển Đảo",
        description: "Sông nước miệt vườn thanh bình và thiên đường đảo ngọc",
        allToursHref: "/tours?keyword=Miền+Nam",
        destinations: [
          {
            id: 9,
            name: "Đảo Ngọc Phú Quốc",
            subTitle: "Thiên đường biển đảo & cáp treo Hòn Thơm",
            imageUrl: "https://images.unsplash.com/photo-1589394815804-964ed0be2eb5?w=800&auto=format&fit=crop&q=80",
            href: "/tours?keyword=Phú+Quốc",
          },
          {
            id: 10,
            name: "Miền Tây Sông Nước",
            subTitle: "Chợ nổi Cái Răng & văn hóa sông nước",
            imageUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80",
            href: "/tours?keyword=Miền+Tây",
          },
          {
            id: 11,
            name: "Quần Đảo Côn Đảo",
            subTitle: "Thiên nhiên hoang sơ & di tích lịch sử",
            imageUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80",
            href: "/tours?keyword=Côn+Đảo",
          },
          {
            id: 12,
            name: "Vũng Tàu – Hồ Tràm",
            subTitle: "Thành phố biển & nghỉ dưỡng cuối tuần",
            imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80",
            href: "/tours?keyword=Vũng+Tàu",
          },
        ],
      },
    ];
  },
};
