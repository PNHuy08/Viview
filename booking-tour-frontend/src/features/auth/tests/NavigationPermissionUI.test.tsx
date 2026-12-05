import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SiteHeader from "@/components/layout/SiteHeader";
import AdminSidebar from "@/features/admin/components/AdminSidebar";
import { authSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push, refresh: vi.fn() }),
}));

function setUser(role: "CUSTOMER" | "ADMIN" | "TOUR_MANAGER" | "TOUR_GUIDE", permissions: string[]) {
  authSession.setUser({
    id: 1,
    fullName: "Test User",
    email: "test@example.com",
    role,
    permissions: permissions as typeof PERMISSIONS[keyof typeof PERMISSIONS][],
  });
  authSession.saveTokens("access-token", "refresh-token");
}

describe("permission-aware navigation", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("shows customer booking/payment links only with view permissions", () => {
    setUser("CUSTOMER", [PERMISSIONS.BOOKING_VIEW_OWN]);
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button"));

    expect(screen.getByText("Xem tour của tôi")).toBeInTheDocument();
    expect(screen.queryByText("Đơn thanh toán")).not.toBeInTheDocument();
  });

  it("keeps manager navigation separate from guide navigation", () => {
    setUser("TOUR_MANAGER", [PERMISSIONS.REVIEW_VIEW]);
    const { unmount } = render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByText("Trang Quản Lý")).toBeInTheDocument();

    unmount();
    setUser("TOUR_GUIDE", [PERMISSIONS.REVIEW_VIEW]);
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.queryByText("Trang Quản Lý")).not.toBeInTheDocument();
  });

  it("keeps the manager menu complete after a profile refresh without permissions", () => {
    setUser("TOUR_MANAGER", [PERMISSIONS.REVIEW_VIEW]);
    render(<SiteHeader />);

    // what /account does on load: store the GET /api/users/me response (no permissions)
    act(() => {
      authSession.setUser({ id: 1, fullName: "Test User", email: "test@example.com", role: "TOUR_MANAGER" });
    });
    fireEvent.click(screen.getByRole("button"));

    expect(screen.getByText("Trang Quản Lý")).toBeInTheDocument();
  });

  it("filters admin sidebar items by the supplied permissions", () => {
    setUser("ADMIN", [PERMISSIONS.USERS_VIEW]);
    render(<AdminSidebar isOpen onClose={vi.fn()} />);

    expect(screen.getByText("Quản Lý Tài Khoản")).toBeInTheDocument();
    expect(screen.queryByText("Phân Quyền & CRUD")).not.toBeInTheDocument();
    expect(screen.queryByText("Danh Mục Tour")).not.toBeInTheDocument();
    expect(screen.queryByText("Kiểm Duyệt Đánh Giá")).not.toBeInTheDocument();
  });
});
