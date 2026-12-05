import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ManagerUserMenu from "@/features/manager/components/ManagerUserMenu";
import { authSession } from "@/lib/auth/session";

function setManager(fullName = "Nguyễn Thu Hà", email = "manager.ha@tourbooking.vn") {
  authSession.setUser({ id: 7, fullName, email, role: "TOUR_MANAGER", permissions: [] });
}

function openMenu() {
  fireEvent.click(screen.getByRole("button", { expanded: false }));
}

describe("ManagerUserMenu", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("is closed by default and shows name + email when opened", () => {
    setManager();
    render(<ManagerUserMenu onLogout={vi.fn()} />);

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    openMenu();

    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByText("manager.ha@tourbooking.vn")).toBeInTheDocument();
    expect(screen.getAllByText("Nguyễn Thu Hà")).toHaveLength(2);
  });

  it("links profile to /account and home to /, without the old back-to-client item", () => {
    setManager();
    render(<ManagerUserMenu onLogout={vi.fn()} />);
    openMenu();

    expect(screen.getByRole("menuitem", { name: /Hồ sơ cá nhân/ })).toHaveAttribute("href", "/account");
    expect(screen.getByRole("menuitem", { name: /Trang chủ/ })).toHaveAttribute("href", "/");
    expect(screen.queryByText(/Về Trang Khách Hàng/i)).not.toBeInTheDocument();
  });

  it("calls onLogout once and closes the menu", async () => {
    setManager();
    const onLogout = vi.fn().mockResolvedValue(undefined);
    render(<ManagerUserMenu onLogout={onLogout} />);
    openMenu();

    fireEvent.click(screen.getByRole("menuitem", { name: /Đăng xuất/ }));

    await waitFor(() => expect(onLogout).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("closes on Escape and on an outside click", () => {
    setManager();
    render(<ManagerUserMenu onLogout={vi.fn()} />);

    openMenu();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    openMenu();
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("falls back gracefully when the user has no name or email", () => {
    authSession.setUser({ id: 1, fullName: "", email: "", role: "TOUR_MANAGER", permissions: [] });
    render(<ManagerUserMenu onLogout={vi.fn()} />);
    openMenu();

    expect(screen.getAllByText("Người dùng")).toHaveLength(2);
  });

  it("updates when the session user changes", () => {
    setManager();
    render(<ManagerUserMenu onLogout={vi.fn()} />);

    act(() => setManager("Trần Văn Bình", "binh@tourbooking.vn"));
    openMenu();

    expect(screen.getByText("binh@tourbooking.vn")).toBeInTheDocument();
  });
});
