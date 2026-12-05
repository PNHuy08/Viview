"use client";

import {
  Eye,
  EyeOff,
  FolderPlus,
  Pencil,
  Plus,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { adminCategories } from "../mock/adminData";
import type { AdminCategory } from "../types/admin";
import { AdminCard, AdminPageHeader, StatusBadge } from "./AdminShell";

type CategoryForm = Omit<AdminCategory, "id" | "tourCount">;
const emptyCategory: CategoryForm = {
  name: "",
  slug: "",
  description: "",
  icon: "🏷️",
  color: "#0284c7",
  status: "active",
  featured: false,
};

export default function AdminCategories() {
  const [categories, setCategories] = useState<AdminCategory[]>(
    adminCategories.map((category) => ({
      ...category,
      featured: category.featured ?? false,
    })),
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyCategory);
  const openForm = (category?: AdminCategory) => {
    setEditingId(category?.id ?? null);
    setForm(
      category
        ? {
            name: category.name,
            slug: category.slug,
            description: category.description,
            icon: category.icon,
            color: category.color,
            status: category.status,
            featured: category.featured,
          }
        : emptyCategory,
    );
    setIsModalOpen(true);
  };
  const closeForm = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };
  const saveCategory = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim() || !form.slug.trim() || !form.description.trim())
      return;
    if (editingId)
      setCategories((current) =>
        current.map((category) =>
          category.id === editingId ? { ...category, ...form } : category,
        ),
      );
    else
      setCategories((current) => [
        { id: `cat-${Date.now()}`, tourCount: 0, ...form },
        ...current,
      ]);
    closeForm();
  };
  const toggleStatus = (id: string) =>
    setCategories((current) =>
      current.map((category) =>
        category.id === id
          ? {
              ...category,
              status: category.status === "active" ? "hidden" : "active",
            }
          : category,
      ),
    );
  const removeCategory = (id: string) =>
    setCategories((current) =>
      current.filter((category) => category.id !== id),
    );
  return (
    <main className="admindek-content">
      <AdminPageHeader
        title="Quản Lý Danh Mục Tour Du Lịch"
        breadcrumb="Danh mục tour"
        actions={
          <button className="btn btn-primary" onClick={() => openForm()}>
            <FolderPlus size={16} /> Thêm Danh Mục Mới
          </button>
        }
      />
      <AdminCard
        title="Danh Mục Phân Loại Tour Trong Hệ Thống"
        description="Quản lý các nhóm tour du lịch hiển thị ngoài trang chủ và bộ lọc khách hàng."
        icon={<Tags size={19} />}
      >
        <div className="admindek-table-responsive">
          <table className="admindek-table categories-table">
            <thead>
              <tr>
                <th>Icon</th>
                <th>Tên Danh Mục & Mã Slug</th>
                <th>Mô Tả Danh Mục</th>
                <th>Số Lượng Tour</th>
                <th>Trạng Thái</th>
                <th>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>
                    <span
                      className="category-icon-box"
                      style={{
                        background: `${category.color}18`,
                        color: category.color,
                      }}
                    >
                      {category.icon}
                    </span>
                    <small className="category-color-code">
                      {category.color}
                    </small>
                  </td>
                  <td>
                    <strong>{category.name}</strong>
                    <small className="table-subtext">/{category.slug}</small>
                  </td>
                  <td className="description-cell">{category.description}</td>
                  <td>
                    <span className="tour-count-badge">
                      🧭 {category.tourCount} Tour
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={category.status} />
                  </td>
                  <td>
                    <div className="category-actions">
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => openForm(category)}
                      >
                        <Pencil size={14} /> Sửa
                      </button>
                      <button
                        className="icon-action"
                        onClick={() => toggleStatus(category.id)}
                        aria-label={
                          category.status === "active"
                            ? "Ẩn danh mục"
                            : "Kích hoạt danh mục"
                        }
                      >
                        {category.status === "active" ? (
                          <EyeOff size={15} />
                        ) : (
                          <Eye size={15} />
                        )}
                      </button>
                      <button
                        className="icon-action danger"
                        onClick={() => removeCategory(category.id)}
                        aria-label="Xóa danh mục"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>
      {isModalOpen ? (
        <div
          className="admin-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <form className="admin-modal category-modal" onSubmit={saveCategory}>
            <div className="admin-modal-header">
              <h3>
                <FolderPlus size={18} />
                {editingId
                  ? "Chỉnh Sửa Danh Mục Tour"
                  : "Thêm Danh Mục Tour Mới"}
              </h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={closeForm}
                aria-label="Đóng"
              >
                <X size={18} />
              </button>
            </div>
            <div className="admin-modal-body">
              <label>
                Tên Danh Mục Tour
                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      name: event.target.value,
                      slug: editingId
                        ? form.slug
                        : event.target.value
                            .toLowerCase()
                            .normalize("NFD")
                            .replace(/[\u0300-\u036f]/g, "")
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/(^-|-$)/g, ""),
                    })
                  }
                  required
                  placeholder="Ví dụ: Du Lịch Biển Đảo"
                />
              </label>
              <div className="admin-form-grid">
                <label>
                  Mã Định Danh (Slug/Code)
                  <input
                    value={form.slug}
                    onChange={(event) =>
                      setForm({ ...form, slug: event.target.value })
                    }
                    required
                    placeholder="beach-island"
                  />
                </label>
                <label>
                  Biểu Tượng
                  <input
                    value={form.icon}
                    onChange={(event) =>
                      setForm({ ...form, icon: event.target.value })
                    }
                    required
                    placeholder="🏖️"
                  />
                </label>
              </div>
              <div className="admin-form-grid">
                <label>
                  Màu Nhận Diện
                  <input
                    className="color-input"
                    type="color"
                    value={form.color}
                    onChange={(event) =>
                      setForm({ ...form, color: event.target.value })
                    }
                  />
                </label>
                <label>
                  Trạng Thái
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        status: event.target.value as AdminCategory["status"],
                      })
                    }
                  >
                    <option value="active">Hoạt Động (Hiển thị)</option>
                    <option value="hidden">Ẩn Khỏi Menu</option>
                  </select>
                </label>
              </div>
              <label>
                Mô Tả Ngắn
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  required
                  rows={3}
                  placeholder="Mô tả đặc trưng của danh mục tour này..."
                />
              </label>
            </div>
            <div className="admin-modal-footer">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={closeForm}
              >
                Hủy
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                <Plus size={15} /> Lưu Danh Mục
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </main>
  );
}
