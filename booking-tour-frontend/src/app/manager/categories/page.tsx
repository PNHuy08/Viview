"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { tourManagementService } from "@/features/tours/services/tourManagementService";
import type { Category } from "@/features/tours/types/tour";
import ManagerPagination from "@/components/shared/ManagerPagination";
import { notifyCategoriesChanged } from "@/features/manager/hooks/useCategoryCount";
import { ApiError } from "@/types/api";
import PermanentDeleteModal from "@/components/shared/PermanentDeleteModal";
import {
  FolderTree,
  CheckCircle2,
  Tags,
  Plus,
  Edit3,
  Trash2,
  Search,
  Eye,
  EyeOff,
  X,
  Sparkles,
  RotateCw,
  AlertTriangle,
} from "lucide-react";

export default function ManagerCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState("");
  const [filterStatus, setFilterStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [categoryActive, setCategoryActive] = useState(true);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Xóa vĩnh viễn danh mục đang ẩn
  const [permanentDeleteTarget, setPermanentDeleteTarget] = useState<Category | null>(null);
  const [permanentDeleteLoading, setPermanentDeleteLoading] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await tourManagementService.getCategoriesForManager();
      setCategories(data);
    } catch (err) {
      console.error("Lỗi khi tải danh mục:", err);
      setCategories([]);
      setLoadError("Không tải được danh mục từ hệ thống. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // Flash message timeout
  useEffect(() => {
    if (actionSuccess) {
      const timer = setTimeout(() => setActionSuccess(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [actionSuccess]);

  useEffect(() => {
    if (actionError) {
      const timer = setTimeout(() => setActionError(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [actionError]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setCategoryName("");
    setCategoryActive(true);
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setCategoryName(cat.name);
    setCategoryActive(cat.isActive !== false);
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) {
      setModalError("Vui lòng nhập tên danh mục.");
      return;
    }
    setModalLoading(true);
    setModalError(null);
    try {
      if (editingCategory) {
        await tourManagementService.updateCategory(editingCategory.id, {
          name: categoryName.trim(),
          isActive: categoryActive,
        });
        setActionSuccess(`Đã cập nhật thành công danh mục "${categoryName.trim()}"!`);
      } else {
        await tourManagementService.createCategory({
          name: categoryName.trim(),
          isActive: categoryActive,
        });
        setActionSuccess(`Đã tạo mới thành công danh mục "${categoryName.trim()}"!`);
      }
      setIsModalOpen(false);
      notifyCategoriesChanged();
      await loadCategories();
    } catch (err: any) {
      setModalError(err.message || "Đã xảy ra lỗi khi lưu danh mục.");
    } finally {
      setModalLoading(false);
    }
  };

  const handleToggleStatus = async (cat: Category) => {
    try {
      await tourManagementService.toggleCategoryStatus(cat.id);
      const nextState = cat.isActive === false;
      setActionSuccess(
        `Đã ${nextState ? "mở hiển thị" : "ẩn"} danh mục "${cat.name}" thành công!`
      );
      notifyCategoriesChanged();
      await loadCategories();
    } catch (err: any) {
      alert(err.message || "Lỗi khi thay đổi trạng thái danh mục.");
    }
  };

  const handleDeleteCategory = async (cat: Category) => {
    if (
      !confirm(
        `Danh mục "${cat.name}" sẽ được chuyển sang trạng thái Đang Ẩn (dữ liệu vẫn được giữ lại). Tiếp tục?`
      )
    ) {
      return;
    }
    try {
      await tourManagementService.deleteCategory(cat.id);
      setActionSuccess(`Đã ẩn danh mục "${cat.name}". Bạn có thể xem lại trong tab Đang Ẩn.`);
      notifyCategoriesChanged();
      await loadCategories();
    } catch (err: any) {
      setActionSuccess(null);
      setActionError(err.message || "Lỗi khi ẩn danh mục.");
    }
  };

  const handleConfirmPermanentDelete = async () => {
    const target = permanentDeleteTarget;
    if (!target) return;
    setPermanentDeleteLoading(true);
    try {
      await tourManagementService.deleteCategoryPermanently(target.id);
      setActionError(null);
      setActionSuccess(`Đã xóa vĩnh viễn danh mục "${target.name}" thành công!`);
      notifyCategoriesChanged();
      await loadCategories();
    } catch (err: any) {
      setActionSuccess(null);
      setActionError(
        err instanceof ApiError && err.code === "CATEGORY_IN_USE"
          ? `Không thể xóa danh mục "${target.name}" vì đang được gắn với một hoặc nhiều tour.`
          : err.message || "Lỗi khi xóa vĩnh viễn danh mục."
      );
    } finally {
      setPermanentDeleteLoading(false);
      setPermanentDeleteTarget(null);
    }
  };

  // Lọc
  const filteredCategories = categories.filter((cat) => {
    const matchKeyword =
      !keyword.trim() || cat.name.toLowerCase().includes(keyword.trim().toLowerCase());
    const isAct = cat.isActive !== false;
    const matchStatus =
      filterStatus === "ALL" ||
      (filterStatus === "ACTIVE" && isAct) ||
      (filterStatus === "INACTIVE" && !isAct);
    return matchKeyword && matchStatus;
  });

  const totalPages = Math.ceil(filteredCategories.length / pageSize) || 1;
  const paginatedCategories = filteredCategories.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Sau khi xóa hàng cuối của một trang, quay về trang cuối còn dữ liệu
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const activeCount = categories.filter((c) => c.isActive !== false).length;
  const inactiveCount = categories.filter((c) => c.isActive === false).length;

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Title */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="admin-page-title-box" style={{ marginBottom: 0 }}>
          <h1 className="admin-page-title">Quản Lý Danh Mục Tour</h1>
          <div className="admin-breadcrumb">
            <Link href="/manager/tours">Trang chủ</Link>
            <span>/</span>
            <span>Quản lý tour</span>
            <span>/</span>
            <span className="current">Danh mục tour</span>
          </div>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
        >
          <Plus size={16} /> Thêm Danh Mục Mới
        </button>
      </div>

      {/* Thông Báo Thành Công Flash */}
      {actionSuccess && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-bold text-emerald-800 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-600" />
            <span>{actionSuccess}</span>
          </div>
          <button
            onClick={() => setActionSuccess(null)}
            className="text-emerald-500 hover:text-emerald-700"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Thông Báo Lỗi Flash */}
      {actionError && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs font-bold text-rose-700 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-rose-600" />
            <span>{actionError}</span>
          </div>
          <button
            onClick={() => setActionError(null)}
            className="text-rose-500 hover:text-rose-700"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {loadError && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs font-bold text-rose-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-rose-600" />
            <span>{loadError}</span>
          </div>
          <button
            onClick={loadCategories}
            className="flex items-center gap-1 text-rose-600 hover:text-rose-800"
          >
            <RotateCw size={14} /> Thử lại
          </button>
        </div>
      )}

      {/* 3 THẺ STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Thẻ 1 */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-5 text-white shadow-sm flex justify-between items-center">
          <div>
            <div className="text-xs uppercase font-bold text-blue-100 tracking-wider">Tổng Số Danh Mục</div>
            <div className="text-2xl font-extrabold mt-1">{categories.length} Danh Mục</div>
            <div className="text-xs text-blue-200 mt-1">Hệ thống phân loại tour</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
            <Tags size={24} />
          </div>
        </div>

        {/* Thẻ 2 */}
        <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl p-5 text-white shadow-sm flex justify-between items-center">
          <div>
            <div className="text-xs uppercase font-bold text-emerald-100 tracking-wider">Đang Mở Bán / Hiển Thị</div>
            <div className="text-2xl font-extrabold mt-1">{activeCount} Đang Mở</div>
            <div className="text-xs text-emerald-200 mt-1">Xuất hiện trên bộ lọc trang chủ</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
            <CheckCircle2 size={24} />
          </div>
        </div>

        {/* Thẻ 3 */}
        <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl p-5 text-white shadow-sm flex justify-between items-center">
          <div>
            <div className="text-xs uppercase font-bold text-amber-100 tracking-wider">Đang Ẩn / Tạm Dừng</div>
            <div className="text-2xl font-extrabold mt-1">{inactiveCount} Đang Ẩn</div>
            <div className="text-xs text-amber-200 mt-1">Được bảo lưu an toàn trong DB</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
            <FolderTree size={24} />
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-[280px]">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm kiếm danh mục theo tên..."
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl">
            <button
              onClick={() => {
                setFilterStatus("ALL");
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                filterStatus === "ALL" ? "bg-white text-slate-800 shadow-xs" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Tất Cả ({categories.length})
            </button>
            <button
              onClick={() => {
                setFilterStatus("ACTIVE");
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                filterStatus === "ACTIVE" ? "bg-emerald-600 text-white shadow-xs" : "text-slate-500 hover:text-emerald-700"
              }`}
            >
              Đang Mở ({activeCount})
            </button>
            <button
              onClick={() => {
                setFilterStatus("INACTIVE");
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                filterStatus === "INACTIVE" ? "bg-amber-500 text-white shadow-xs" : "text-slate-500 hover:text-amber-700"
              }`}
            >
              Đang Ẩn ({inactiveCount})
            </button>
          </div>
        </div>

        <div className="text-xs text-slate-500 font-semibold">
          Hiển thị: <span className="text-teal-700 font-bold">{filteredCategories.length} Danh mục</span>
        </div>
      </div>

      {/* BẢNG DANH MỤC */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex justify-between items-center">
          <div>
            <h2 className="font-bold text-slate-800 text-base">Danh Sách Danh Mục Tour Du Lịch</h2>
            <p className="text-xs text-slate-500">Quản lý các nhóm tour, điều chỉnh trạng thái Ẩn / Hiện tức thì</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5">Mã & STT</th>
                <th className="px-5 py-3.5">Tên Danh Mục</th>
                <th className="px-5 py-3.5">Mô Tả & Định Nghĩa</th>
                <th className="px-5 py-3.5 text-center">Trạng Thái Ẩn / Hiện</th>
                <th className="px-5 py-3.5 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    <RotateCw size={20} className="animate-spin mx-auto mb-2 text-teal-600" />
                    Đang tải danh mục từ hệ thống...
                  </td>
                </tr>
              ) : paginatedCategories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    Không tìm thấy danh mục nào phù hợp.
                  </td>
                </tr>
              ) : (
                paginatedCategories.map((cat, idx) => {
                  const isActive = cat.isActive !== false;
                  return (
                    <tr key={cat.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-4 font-bold text-slate-400">
                        <span className="font-mono text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded mr-2">
                          #{cat.id}
                        </span>
                        <span>#{(currentPage - 1) * pageSize + idx + 1}</span>
                      </td>
                      <td className="px-5 py-4 font-bold text-slate-800 flex items-center gap-2.5">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                            isActive
                              ? "bg-teal-50 text-teal-700 border border-teal-200"
                              : "bg-slate-100 text-slate-400 border border-slate-200"
                          }`}
                        >
                          {cat.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className={isActive ? "text-slate-800 font-bold" : "text-slate-500 line-through"}>
                            {cat.name}
                          </div>
                          <div className="text-[11px] text-slate-400 font-normal">
                            Phân loại cấp 1
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-500 max-w-xs">
                        Các tour du lịch khám phá theo chuyên đề {cat.name}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => handleToggleStatus(cat)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition-all shadow-2xs ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                              : "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100"
                          }`}
                          title="Bấm để Đổi Trạng Thái Ẩn/Hiện"
                        >
                          {isActive ? (
                            <>
                              <Eye size={13} className="text-emerald-600" />
                              <span>ĐANG MỞ (HIỂN THỊ)</span>
                            </>
                          ) : (
                            <>
                              <EyeOff size={13} className="text-amber-600" />
                              <span>ĐANG ẨN (TẠM DỪNG)</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-right space-x-1.5">
                        <button
                          onClick={() => openEditModal(cat)}
                          className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-200 transition"
                          title="Chỉnh sửa danh mục"
                        >
                          <Edit3 size={14} />
                        </button>
                        {isActive ? (
                          <button
                            onClick={() => handleDeleteCategory(cat)}
                            className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition"
                            title="Ẩn danh mục"
                          >
                            <Trash2 size={14} />
                          </button>
                        ) : (
                          <button
                            onClick={() => setPermanentDeleteTarget(cat)}
                            className="p-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:border-rose-300 transition"
                            title="Xóa vĩnh viễn"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Phân Trang */}
        {filteredCategories.length > 0 && (
          <div className="p-4 border-t border-slate-100">
            <ManagerPagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredCategories.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCurrentPage(1);
              }}
              pageSizeOptions={[5, 10, 20]}
            />
          </div>
        )}
      </div>

      {/* MODAL XÁC NHẬN XÓA VĨNH VIỄN */}
      <PermanentDeleteModal
        isOpen={permanentDeleteTarget !== null}
        title="Xác Nhận Xóa Vĩnh Viễn Danh Mục"
        itemLabel="Danh mục"
        itemName={permanentDeleteTarget?.name ?? ""}
        note="Lưu ý: chỉ có thể xóa vĩnh viễn khi danh mục không gắn với bất kỳ tour nào."
        loading={permanentDeleteLoading}
        onClose={() => setPermanentDeleteTarget(null)}
        onConfirm={handleConfirmPermanentDelete}
      />

      {/* MODAL THÊM / SỬA DANH MỤC */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition"
            >
              <X size={20} />
            </button>

            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <FolderTree size={20} className="text-teal-600" />
              <span>{editingCategory ? "Chỉnh Sửa Danh Mục Tour" : "Tạo Mới Danh Mục Tour"}</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {editingCategory
                ? "Cập nhật tên hoặc tùy chỉnh trạng thái ẩn/hiện danh mục"
                : "Thêm một nhóm chủ đề tour mới vào hệ sinh thái"}
            </p>

            {modalError && (
              <div className="mt-4 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-600 border border-rose-200 flex items-center gap-2">
                <AlertTriangle size={15} />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tên Danh Mục Tour *
                </label>
                <input
                  type="text"
                  required
                  placeholder="VD: Du Lịch Sinh Thái, Du Lịch Mạo Hiểm..."
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Trạng Thái Hiển Thị (Ẩn / Hiện) *
                </label>
                <select
                  value={categoryActive ? "ACTIVE" : "INACTIVE"}
                  onChange={(e) => setCategoryActive(e.target.value === "ACTIVE")}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 bg-white"
                >
                  <option value="ACTIVE">Hoạt động (ĐANG MỞ - Hiện trên web & bộ lọc)</option>
                  <option value="INACTIVE">Tạm ẩn (ĐANG ẨN - Ẩn khỏi bộ lọc khách hàng)</option>
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  Nếu chọn Tạm ẩn, khách hàng sẽ không thấy danh mục này khi tìm kiếm tour trên trang chủ.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl transition shadow-xs disabled:opacity-50"
                >
                  {modalLoading
                    ? "Đang lưu..."
                    : editingCategory
                    ? "Lưu Thay Đổi"
                    : "Tạo Danh Mục"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}