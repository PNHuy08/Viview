"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import AuthGuard from "@/features/auth/components/AuthGuard";
import { authService } from "@/features/auth/services/authService";
import ManagerUserMenu from "@/features/manager/components/ManagerUserMenu";
import { useCategoryCount } from "@/features/manager/hooks/useCategoryCount";
import { usePlaceCount } from "@/features/manager/hooks/usePlaceCount";
import { useGuideCount } from "@/features/manager/hooks/useGuideCount";
import { authSession } from "@/lib/auth/session";
import {
  Compass,
  FolderTree,
  MapPin,
  Calendar,
  Image as ImageIcon,
  UserCheck,
  FileSpreadsheet,
  CreditCard,
  MessageSquare,
  TicketPercent,
  BarChart3,
  Search,
  Bell,
  Menu,
  LogOut,
} from "lucide-react";

export default function ManagerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const user = authSession.user();
  const [searchKeyword, setSearchKeyword] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const categoryCount = useCategoryCount();
  const placeCount = usePlaceCount();
  const guideCount = useGuideCount();

  const SYSTEM_SEARCH_ITEMS = [
    {
      title: "Kho Quản Lý Tour Mở Bán",
      sub: "Xem 12 tour, lịch khởi hành & thêm tour mới",
      badge: "TOUR",
      href: "/manager/tours",
      icon: <Compass size={16} />,
    },
    {
      title: "Vịnh Hạ Long & Du Thuyền 5 Sao",
      sub: "TOUR-QN-001 • Quảng Ninh • 3N2Đ",
      badge: "TOUR",
      href: "/manager/tours",
      icon: <Compass size={16} />,
    },
    {
      title: "Chinh Phục Fansipan & Sa Pa",
      sub: "TOUR-LC-001 • Lào Cai • 2N1Đ",
      badge: "TOUR",
      href: "/manager/tours",
      icon: <Compass size={16} />,
    },
    {
      title: "Đà Nẵng – Bà Nà Hills Cầu Vàng",
      sub: "TOUR-DN-001 • Đà Nẵng • 3N2Đ",
      badge: "TOUR",
      href: "/manager/tours",
      icon: <Compass size={16} />,
    },
    {
      title: "Quản Lý Địa Điểm Tham Quan",
      sub:
        placeCount === null
          ? "Điểm đến nổi bật 3 miền Bắc - Trung - Nam"
          : `${placeCount} điểm đến nổi bật 3 miền Bắc - Trung - Nam`,
      badge: "ĐỊA ĐIỂM",
      href: "/manager/places",
      icon: <MapPin size={16} />,
    },
    {
      title: "Quần Thể Danh Thắng Tràng An",
      sub: "Ninh Bình • Miền Bắc",
      badge: "ĐỊA ĐIỂM",
      href: "/manager/places",
      icon: <MapPin size={16} />,
    },
    {
      title: "Phố Cổ Hội An & Cù Lao Chàm",
      sub: "Quảng Nam • Miền Trung",
      badge: "ĐỊA ĐIỂM",
      href: "/manager/places",
      icon: <MapPin size={16} />,
    },
    {
      title: "Quản Lý Danh Mục Nhóm Tour",
      sub:
        categoryCount === null
          ? "Nhóm danh mục du lịch toàn quốc"
          : `${categoryCount} nhóm danh mục du lịch toàn quốc`,
      badge: "DANH MỤC",
      href: "/manager/categories",
      icon: <FolderTree size={16} />,
    },
    {
      title: "Quản Lý Lịch Khởi Hành & Đoàn",
      sub: "Theo dõi 25 đoàn, tình trạng giữ chỗ & HDV",
      badge: "LỊCH TRÌNH",
      href: "/manager/departures",
      icon: <Calendar size={16} />,
    },
    {
      title: "Quản Lý Thư Viện Hình Ảnh (Media)",
      sub: "Kho 8+ hình ảnh chất lượng cao, CDN & R2 Storage",
      badge: "HÌNH ẢNH",
      href: "/manager/media",
      icon: <ImageIcon size={16} />,
    },
    {
      title: "Phân Công & Đội Ngũ Hướng Dẫn Viên",
      sub:
        guideCount === null
          ? "Theo dõi đánh giá & phân công tour cho HDV"
          : `${guideCount} hướng dẫn viên sẵn sàng dẫn đoàn & phân công tour`,
      badge: "HDV",
      href: "/manager/guides",
      icon: <UserCheck size={16} />,
    },
    {
      title: "Kiểm Duyệt Đánh Giá & Bình Luận",
      sub: "Duyệt đánh giá của khách hàng, ẩn, phản hồi",
      badge: "ĐÁNH GIÁ",
      href: "/manager/reviews",
      icon: <MessageSquare size={16} />,
    },
  ];

  const searchResults = SYSTEM_SEARCH_ITEMS.filter((item) => {
    if (!searchKeyword.trim()) {
      return true;
    }

    const kw = searchKeyword.toLowerCase();

    return (
      item.title.toLowerCase().includes(kw) ||
      item.sub.toLowerCase().includes(kw) ||
      item.badge.toLowerCase().includes(kw)
    );
  });

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }

      if (e.key === "Escape") {
        setIsSearchOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    await authService.logout();
    router.push("/login");
    router.refresh();
  };

  const getInitials = (name?: string) => {
    if (!name) {
      return "TH";
    }

    return (
      name
        .trim()
        .split(" ")
        .map((p) => p[0])
        .slice(-2)
        .join("")
        .toUpperCase() || "TH"
    );
  };

  return (
    <AuthGuard allowedRoles={["TOUR_MANAGER", "ADMIN"]}>
      <div className="admin-page-wrapper">
        <aside className="admin-sidebar">
          <div className="admin-sidebar-brand">
            <div className="flex items-center gap-2">
              <span className="brand-logo-icon">🌿</span>
              <div>
                <span className="brand-logo-text">BookingTour</span>
                <span className="brand-sub-badge">
                  OPERATIONS MANAGER
                </span>
              </div>
            </div>
          </div>

          <div className="admin-profile-card">
            <div className="admin-avatar-circle">
              <span>{getInitials(user?.fullName)}</span>
            </div>

            <div className="admin-profile-info">
              <h4 className="admin-profile-name">
                {user?.fullName || "Nguyễn Thu Hà"}
              </h4>
              <p className="admin-profile-role">Trưởng Phòng Vận Hành</p>
            </div>
          </div>

          <nav className="admin-nav-menu flex-1 overflow-y-auto">
            <div className="admin-nav-group-title">NHÓM QUẢN LÝ TOUR</div>

            <ul className="admin-nav-list">
              <li className="admin-nav-item">
                <Link
                  href="/manager/tours"
                  className={`admin-nav-link ${
                    pathname.startsWith("/manager/tours") ? "active" : ""
                  }`}
                >
                  <Compass size={18} />
                  <span>Tour</span>
                  <span className="admin-nav-badge badge-teal">
                    12 Tour
                  </span>
                </Link>
              </li>

              <li className="admin-nav-item">
                <Link
                  href="/manager/categories"
                  className={`admin-nav-link ${
                    pathname.startsWith("/manager/categories")
                      ? "active"
                      : ""
                  }`}
                >
                  <FolderTree size={18} />
                  <span>Danh Mục</span>
                  {categoryCount !== null && (
                    <span className="admin-nav-badge badge-blue">
                      {categoryCount} Nhóm
                    </span>
                  )}
                </Link>
              </li>

              <li className="admin-nav-item">
                <Link
                  href="/manager/places"
                  className={`admin-nav-link ${
                    pathname.startsWith("/manager/places") ? "active" : ""
                  }`}
                >
                  <MapPin size={18} />
                  <span>Địa Điểm</span>
                  {placeCount !== null && (
                    <span className="admin-nav-badge badge-blue">
                      {placeCount} Điểm
                    </span>
                  )}
                </Link>
              </li>

              <li className="admin-nav-item">
                <Link
                  href="/manager/departures"
                  className={`admin-nav-link ${
                    pathname.startsWith("/manager/departures")
                      ? "active"
                      : ""
                  }`}
                >
                  <Calendar size={18} />
                  <span>Lịch Khởi Hành</span>
                  <span className="admin-nav-badge badge-blue">
                    25 Đoàn
                  </span>
                </Link>
              </li>

              <li className="admin-nav-item">
                <Link
                  href="/manager/media"
                  className={`admin-nav-link ${
                    pathname.startsWith("/manager/media") ? "active" : ""
                  }`}
                >
                  <ImageIcon size={18} />
                  <span>Hình Ảnh</span>
                  <span className="admin-nav-badge badge-orange">
                    Kho Ảnh
                  </span>
                </Link>
              </li>
            </ul>

            <div className="admin-nav-group-title">
              NHÓM QUẢN LÝ VẬN HÀNH
            </div>

            <ul className="admin-nav-list">
              <li className="admin-nav-item">
                <Link
                  href="/manager/guides"
                  className={`admin-nav-link ${
                    pathname.startsWith("/manager/guides") ? "active" : ""
                  }`}
                >
                  <UserCheck size={18} />
                  <span>Hướng Dẫn Viên</span>
                  {guideCount !== null && (
                    <span className="admin-nav-badge badge-teal">
                      {guideCount} HDV
                    </span>
                  )}
                </Link>
              </li>

              <li className="admin-nav-item">
                <a href="#bookings" className="admin-nav-link">
                  <FileSpreadsheet size={18} />
                  <span>Đơn Đặt Tour</span>
                  <span className="admin-nav-badge badge-orange">
                    142 Đơn
                  </span>
                </a>
              </li>

               <li className="admin-nav-item">
                <Link
                  href="/manager/payments"
                  className={`admin-nav-link ${
                    pathname.startsWith("/manager/payments") ? "active" : ""
                  }`}
                >
                   <CreditCard size={18} />
                  <span>Thanh Toán</span>
                  <span className="admin-nav-badge badge-orange">
                      Giao Dịch
                  </span>
                </Link>
              </li>

              <li className="admin-nav-item">
                <Link
                  href="/manager/reviews"
                  className={`admin-nav-link ${
                    pathname.startsWith("/manager/reviews") ? "active" : ""
                  }`}
                >
                  <MessageSquare size={18} />
                  <span>Đánh Giá & Bình Luận</span>
                  <span className="admin-nav-badge badge-active">
                    Duyệt
                  </span>
                </Link>
              </li>
            </ul>

            <div className="admin-nav-group-title">
              MARKETING & BÁO CÁO
            </div>

            <ul className="admin-nav-list">
              <li className="admin-nav-item">
                <Link
                  href="/manager/vouchers"
                  className={`admin-nav-link ${
                    pathname.startsWith("/manager/vouchers") ? "active" : ""
                  }`}
                >
                  <TicketPercent size={18} />
                  <span>Khuyến Mãi / Voucher</span>
                </Link>
              </li>

              <li className="admin-nav-item">
                <a href="#revenue" className="admin-nav-link">
                  <BarChart3 size={18} />
                  <span>Báo Cáo Doanh Thu</span>
                </a>
              </li>
            </ul>
          </nav>

          <div
            style={{
              padding: "12px 16px",
              borderTop: "1px solid #1e293b",
            }}
          >
            <button
              onClick={handleLogout}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                padding: "8px 12px",
                borderRadius: "8px",
                fontSize: "12px",
                fontWeight: "600",
                color: "#f87171",
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.2)",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              <LogOut size={14} />
              Đăng xuất Quản Lý
            </button>
          </div>
        </aside>

        <div className="admin-main-container">
          <header className="admin-topbar">
            <div className="flex items-center gap-3 relative">
              <button
                type="button"
                className="admin-topbar-toggle"
                aria-label="Toggle menu"
              >
                <Menu size={20} />
              </button>

              <div className="admin-topbar-search relative">
                <Search size={16} className="text-slate-400" />

                <input
                  type="text"
                  placeholder="Tìm kiếm nhanh trong hệ thống..."
                  value={searchKeyword}
                  onChange={(e) => {
                    setSearchKeyword(e.target.value);
                    setIsSearchOpen(true);
                  }}
                  onFocus={() => setIsSearchOpen(true)}
                />

                <span className="search-shortcut">Ctrl K</span>

                {isSearchOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsSearchOpen(false)}
                    />

                    <div className="absolute left-0 top-full mt-2 w-[420px] max-w-[90vw] bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                      <div className="p-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {searchKeyword.trim()
                            ? "Kết Quả Tìm Kiếm Hệ Thống"
                            : "Phím Tắt Điều Hướng Nhanh"}
                        </span>

                        <span className="text-[10px] text-slate-400 bg-white border border-slate-200 px-1.5 py-0.5 rounded font-mono">
                          ESC đóng
                        </span>
                      </div>

                      <div className="max-h-80 overflow-y-auto p-2 space-y-1 text-xs">
                        {searchResults.length === 0 ? (
                          <div className="py-6 text-center text-slate-400">
                            Không tìm thấy kết quả phù hợp cho &quot;
                            {searchKeyword}
                            &quot;
                          </div>
                        ) : (
                          searchResults.map((item, idx) => (
                            <Link
                              key={idx}
                              href={item.href}
                              onClick={() => {
                                setIsSearchOpen(false);
                                setSearchKeyword("");
                              }}
                              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition group"
                            >
                              <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 group-hover:bg-teal-700 group-hover:text-white transition">
                                {item.icon}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="font-bold text-slate-800 truncate group-hover:text-teal-700 transition">
                                  {item.title}
                                </div>

                                <div className="text-[11px] text-slate-400 truncate">
                                  {item.sub}
                                </div>
                              </div>

                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 shrink-0">
                                {item.badge}
                              </span>
                            </Link>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                className="admin-notification-btn"
                aria-label="Thông báo"
              >
                <Bell size={20} />
                <span className="notification-dot" />
              </button>

              <ManagerUserMenu onLogout={handleLogout} />
            </div>
          </header>

          <main className="admin-content-body">{children}</main>
        </div>
      </div>
    </AuthGuard>
  );
}