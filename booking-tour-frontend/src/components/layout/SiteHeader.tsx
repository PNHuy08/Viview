"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  User,
  Ticket,
  CreditCard,
  LogOut,
  ChevronDown,
  Shield,
  Menu,
  X,
  Lock,
} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { authSession } from "@/lib/auth/session";
import { authService } from "@/features/auth/services/authService";
import { PERMISSIONS } from "@/lib/auth/permissions";
import UserAvatar from "@/components/ui/UserAvatar";
import type { UserInfo } from "@/types/auth";

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => setUser(authSession.user());

    sync();
    window.addEventListener("auth-changed", sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener("auth-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const profileFetched = useRef(false);

  // useEffect(() => {
  //   if (!user) {
  //     profileFetched.current = false;
  //     return;
  //   }

  //   if (user.picture || profileFetched.current) return;

  //   profileFetched.current = true;
    // const permissions = localStorage.getItem("")
    // authService
  //     .getCurrentUser()
  //     .then((profile) => {
  //       console.log(">>>SITE HEADER: ",profile)
  //       authSession.setUser(profile)

  //     })
  //     .catch(() => {});
  // }, [user]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  async function logout() {
    setDropdownOpen(false);
    await authService.logout();
    router.push("/login");
    router.refresh();
  }

  const roleUpper = String(user?.role ?? "CUSTOMER").toUpperCase();
  const isAdmin = roleUpper === "ADMIN";

  const isManagerOrStaff =
    roleUpper === "TOUR_MANAGER" &&
    authSession.hasPermission(PERMISSIONS.REVIEW_VIEW);

  const canViewBookings = authSession.hasPermission(
    PERMISSIONS.BOOKING_VIEW_OWN,
  );

  const canViewPayments = authSession.hasPermission(
    PERMISSIONS.PAYMENT_VIEW_OWN,
  );

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        backgroundColor: "#ffffff",
        borderBottom: "1px solid #f1f5f9",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.04)",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 24px",
          height: "72px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            textDecoration: "none",
            color: "#0f766e",
            fontSize: "22px",
            fontWeight: "800",
          }}
        >
          <div
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "50%",
              backgroundColor: "#f59e0b",
              color: "#ffffff",
              display: "grid",
              placeItems: "center",
            }}
          >
            <Compass size={20} />
          </div>
          <span style={{ color: "#0f766e" }}>BookingTour</span>
        </Link>

        <nav
          style={{
            display: "flex",
            alignItems: "center",
            gap: "28px",
            fontSize: "14px",
            fontWeight: "600",
          }}
          className="hide-mobile"
        >
          <Link
            href="/"
            style={{
              textDecoration: "none",
              color: pathname === "/" ? "#0f766e" : "#475569",
              fontWeight: pathname === "/" ? "700" : "600",
              borderBottom:
                pathname === "/"
                  ? "2px solid #0f766e"
                  : "2px solid transparent",
              padding: "24px 2px",
              transition: "color 0.2s",
            }}
          >
            Trang chủ
          </Link>

          <Link
            href="/tours"
            style={{
              textDecoration: "none",
              color: pathname.startsWith("/tours") ? "#0f766e" : "#475569",
              fontWeight: pathname.startsWith("/tours") ? "700" : "600",
              borderBottom: pathname.startsWith("/tours")
                ? "2px solid #0f766e"
                : "2px solid transparent",
              padding: "24px 2px",
              transition: "color 0.2s",
            }}
          >
            Tour du lịch
          </Link>

          <Link
            href="/explore"
            style={{
              textDecoration: "none",
              color:
                pathname.startsWith("/explore") ||
                pathname.startsWith("/departures")
                  ? "#0f766e"
                  : "#475569",
              fontWeight:
                pathname.startsWith("/explore") ||
                pathname.startsWith("/departures")
                  ? "700"
                  : "600",
              borderBottom:
                pathname.startsWith("/explore") ||
                pathname.startsWith("/departures")
                  ? "2px solid #0f766e"
                  : "2px solid transparent",
              padding: "24px 2px",
              transition: "color 0.2s",
            }}
          >
            Khám phá
          </Link>

          <Link
            href="/reviews"
            style={{
              textDecoration: "none",
              color: pathname.startsWith("/reviews") ? "#0f766e" : "#475569",
              fontWeight: pathname.startsWith("/reviews") ? "700" : "600",
              borderBottom: pathname.startsWith("/reviews")
                ? "2px solid #0f766e"
                : "2px solid transparent",
              padding: "24px 2px",
              transition: "color 0.2s",
            }}
          >
            Về chúng tôi
          </Link>
        </nav>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          {pathname === "/bookings/new" && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                color: "#0f766e",
                fontSize: "13px",
                fontWeight: "600",
              }}
              className="hide-mobile"
            >
              <Lock size={15} color="#0f766e" />
              <span>Giao dịch an toàn 100% (SSL 256–bit)</span>
            </div>
          )}

          {pathname.startsWith("/payments") && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                color: "#d97706",
                fontSize: "13px",
                fontWeight: "700",
              }}
              className="hide-mobile"
            >
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: "#f59e0b",
                  display: "inline-block",
                  boxShadow: "0 0 0 2px rgba(245, 158, 11, 0.2)",
                }}
              />
              <span>Cổng thanh toán tự động</span>
            </div>
          )}

          {user ? (
            <div style={{ position: "relative" }} ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "6px 14px",
                  backgroundColor: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "28px",
                  cursor: "pointer",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
                  transition: "all 0.2s",
                }}
              >
                <UserAvatar
                  name={user.fullName}
                  picture={user.picture}
                  size={32}
                />

                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#1e293b",
                    maxWidth: "140px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {user.fullName || "Người dùng"}
                </span>

                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    padding: "2px 8px",
                    borderRadius: "20px",
                    fontSize: "11px",
                    fontWeight: "700",
                    letterSpacing: "0.5px",
                    backgroundColor: isAdmin ? "#fee2e2" : "#ccfbf1",
                    color: isAdmin ? "#dc2626" : "#0f766e",
                    border: isAdmin
                      ? "1px solid #fecaca"
                      : "1px solid #99f6e4",
                  }}
                >
                  <Shield size={11} /> {roleUpper}
                </span>

                <ChevronDown size={14} color="#94a3b8" />
              </button>

              {dropdownOpen && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "48px",
                    width: "230px",
                    backgroundColor: "#ffffff",
                    borderRadius: "14px",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
                    border: "1px solid #f1f5f9",
                    padding: "8px 0",
                    zIndex: 100,
                  }}
                >
                  <div
                    style={{
                      padding: "10px 16px",
                      borderBottom: "1px solid #f1f5f9",
                    }}
                  >
                    <strong
                      style={{
                        display: "block",
                        fontSize: "14px",
                        color: "#1e293b",
                      }}
                    >
                      {user.fullName}
                    </strong>

                    <span
                      style={{
                        fontSize: "12px",
                        color: "#94a3b8",
                      }}
                    >
                      {user.email}
                    </span>
                  </div>

                  <Link
                    href="/account"
                    onClick={() => setDropdownOpen(false)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "10px 16px",
                      fontSize: "13px",
                      color: "#334155",
                      textDecoration: "none",
                    }}
                  >
                    <User size={16} color="#0f766e" />
                    Hồ sơ cá nhân
                  </Link>

                  {canViewBookings && (
                    <Link
                      href="/bookings"
                      onClick={() => setDropdownOpen(false)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "10px 16px",
                        fontSize: "13px",
                        color: "#334155",
                        textDecoration: "none",
                      }}
                    >
                      <Ticket size={16} color="#0f766e" />
                      Xem tour của tôi
                    </Link>
                  )}

                  {canViewPayments && (
                    <Link
                      href="/payments"
                      onClick={() => setDropdownOpen(false)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "10px 16px",
                        fontSize: "13px",
                        color: "#334155",
                        textDecoration: "none",
                      }}
                    >
                      <CreditCard size={16} color="#0f766e" />
                      Đơn thanh toán
                    </Link>
                  )}

                  {isManagerOrStaff && (
                    <Link
                      href="/manager/tours"
                      onClick={() => setDropdownOpen(false)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "10px 16px",
                        fontSize: "13px",
                        color: "#0f766e",
                        fontWeight: "700",
                        textDecoration: "none",
                      }}
                    >
                      <Shield size={16} color="#0f766e" />
                      Trang Quản Lý
                    </Link>
                  )}

                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setDropdownOpen(false)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "10px 16px",
                        fontSize: "13px",
                        color: "#334155",
                        textDecoration: "none",
                      }}
                    >
                      <Shield size={16} color="#dc2626" />
                      Quản trị Admin
                    </Link>
                  )}

                  <div
                    style={{
                      borderTop: "1px solid #f1f5f9",
                      margin: "4px 0",
                    }}
                  />

                  <button
                    type="button"
                    onClick={logout}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "10px 16px",
                      fontSize: "13px",
                      color: "#dc2626",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <LogOut size={16} />
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <Link
                href="/login"
                style={{
                  padding: "8px 18px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "14px",
                  fontWeight: "600",
                  color: "#334155",
                  textDecoration: "none",
                }}
              >
                Đăng nhập
              </Link>

              <Link
                href="/register"
                style={{
                  padding: "8px 18px",
                  borderRadius: "8px",
                  backgroundColor: "#0f766e",
                  color: "#ffffff",
                  fontSize: "14px",
                  fontWeight: "600",
                  textDecoration: "none",
                }}
              >
                Đăng ký
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: "none",
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#334155",
            }}
            className="show-mobile"
            aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu"}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </header>
  );
}