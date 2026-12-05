"use client";

import Link from "next/link";
import { Bell, ChevronLeft, Menu, Search, X } from "lucide-react";

interface AdminHeaderProps {
  onMenuClick: () => void;
  onClose: () => void;
}

export default function AdminHeader({
  onMenuClick,
  onClose,
}: AdminHeaderProps) {
  return (
    <header className="admindek-topbar">
      <div className="admindek-topbar-left">
        <button
          type="button"
          className="admindek-toggle-btn"
          onClick={onMenuClick}
          aria-label="Mở menu"
        >
          <Menu size={18} />
        </button>
        <label className="admindek-topbar-search">
          <Search size={15} />
          <input
            type="text"
            placeholder="Tìm kiếm tài khoản, tour, đơn đặt..."
          />
          <span className="admindek-search-badge">Ctrl K</span>
        </label>
      </div>
      <div className="admindek-topbar-right">
        <Link href="/" className="admindek-btn-site">
          <ChevronLeft size={15} />
          <span>Về Trang Chủ Khách Hàng</span>
        </Link>
        <button
          type="button"
          className="admindek-icon-btn"
          aria-label="Thông báo"
        >
          <Bell size={18} />
          <span className="admindek-icon-badge" />
        </button>
        <div className="admin-topbar-user">AQ</div>
        <button
          type="button"
          className="admin-mobile-close"
          onClick={onClose}
          aria-label="Đóng menu"
        >
          <X size={18} />
        </button>
      </div>
    </header>
  );
}
