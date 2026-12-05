export interface MediaItem {
  id: number;
  title: string;
  category: "TOUR" | "PLACE" | "BANNER";
  url: string;
  createdAt: string;
  fileSize: string;
  dimensions?: string;
  uploadedBy?: string;
  tourId?: number;
  tourCode?: string;
  tourTitle?: string;
  folderPath?: string;
}

export const INITIAL_MEDIA_ITEMS: MediaItem[] = [
  {
    id: 1,
    title: "Du Thuyền Hạ Long 5 Sao",
    category: "TOUR",
    url: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
    createdAt: "15/09/2026",
    fileSize: "1.4 MB",
    dimensions: "1920x1080",
    uploadedBy: "Nguyễn Thu Hà",
    tourId: 1,
    tourCode: "TOUR-QN-001",
    tourTitle: "Khám Phá Vịnh Hạ Long – Du Thuyền 5 Sao 3N2Đ",
    folderPath: "tours/1/",
  },
  {
    id: 2,
    title: "Đỉnh Fansipan Sa Pa Mùa Lúa",
    category: "TOUR",
    url: "https://images.unsplash.com/photo-1741319262968-442c9efd49c7?auto=format&fit=crop&w=1200&q=80",
    createdAt: "12/09/2026",
    fileSize: "1.6 MB",
    dimensions: "1920x1280",
    uploadedBy: "Nguyễn Thu Hà",
    tourId: 2,
    tourCode: "TOUR-LC-001",
    tourTitle: "Chinh Phục Fansipan & Săn Mây Sa Pa 2N1Đ",
    folderPath: "tours/2/",
  },
  {
    id: 3,
    title: "Cầu Vàng Bà Nà Hills Đà Nẵng",
    category: "TOUR",
    url: "https://images.unsplash.com/photo-1750511232590-b76e256b006f?auto=format&fit=crop&w=1200&q=80",
    createdAt: "10/09/2026",
    fileSize: "2.1 MB",
    dimensions: "2048x1365",
    uploadedBy: "Nguyễn Thu Hà",
    tourId: 3,
    tourCode: "TOUR-DN-001",
    tourTitle: "Đà Nẵng – Hội An – Bà Nà Hills Cầu Vàng 4N3Đ",
    folderPath: "tours/3/",
  },
  {
    id: 4,
    title: "Đảo Ngọc Phú Quốc Biển Xanh",
    category: "TOUR",
    url: "https://images.unsplash.com/photo-1598552506011-1f4ed1061eb3?auto=format&fit=crop&w=1200&q=80",
    createdAt: "08/09/2026",
    fileSize: "1.6 MB",
    dimensions: "1920x1080",
    uploadedBy: "Trần Quốc Hưng",
    tourId: 4,
    tourCode: "TOUR-KG-001",
    tourTitle: "Thiên Đường Biển Đảo Phú Quốc",
    folderPath: "tours/4/",
  },
  {
    id: 5,
    title: "Eo Gió & Biển Kỳ Co Quy Nhơn",
    category: "TOUR",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    createdAt: "06/09/2026",
    fileSize: "1.6 MB",
    dimensions: "1920x1080",
    uploadedBy: "Nguyễn Thu Hà",
    folderPath: "tours/",
  },
  {
    id: 6,
    title: "Quần Thể Danh Thắng Tràng An",
    category: "PLACE",
    url: "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?auto=format&fit=crop&w=1200&q=80",
    createdAt: "02/09/2026",
    fileSize: "1.9 MB",
    dimensions: "2048x1360",
    uploadedBy: "Nguyễn Thu Hà",
    folderPath: "places/",
  },
  {
    id: 7,
    title: "Phố Cổ Hội An Lung Linh Đèn Lồng",
    category: "PLACE",
    url: "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
    createdAt: "28/08/2026",
    fileSize: "2.3 MB",
    dimensions: "1920x1280",
    uploadedBy: "Trần Quốc Hưng",
    folderPath: "places/",
  },
  {
    id: 8,
    title: "Chợ Nổi Cái Răng Cần Thơ",
    category: "PLACE",
    url: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1200&q=80",
    createdAt: "25/08/2026",
    fileSize: "1.7 MB",
    dimensions: "1920x1080",
    uploadedBy: "Nguyễn Thu Hà",
    folderPath: "places/",
  },
];
