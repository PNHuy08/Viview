"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { placeService } from "@/features/places/services/placeService";
import type { DestinationPlace, PlaceInputPayload } from "@/features/places/types/place";
import PlaceFormModal from "@/features/places/components/PlaceFormModal";
import ManagerPagination from "@/components/shared/ManagerPagination";
import PermanentDeleteModal from "@/components/shared/PermanentDeleteModal";
import { notifyPlacesChanged } from "@/features/manager/hooks/usePlaceCount";
import { ApiError } from "@/types/api";
import {
  MapPin,
  Mountain,
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Compass,
  CheckCircle2,
  TreePine,
  Search,
  X,
  AlertTriangle,
  RotateCw,
  FolderTree,
} from "lucide-react";

const DEFAULT_THUMBNAIL =
  "https://images.unsplash.com/photo-1528127269322-539801943592?w=500&auto=format&fit=crop&q=80";

type StatusFilter = "ALL" | "OPEN" | "HIDDEN";

export default function ManagerPlacesPage() {
  const [places, setPlaces] = useState<DestinationPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [regionFilter, setRegionFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Modal thêm / sửa
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlace, setEditingPlace] = useState<DestinationPlace | null>(null);

  // Xóa vĩnh viễn địa điểm đang ẩn
  const [permanentDeleteTarget, setPermanentDeleteTarget] = useState<DestinationPlace | null>(null);
  const [permanentDeleteLoading, setPermanentDeleteLoading] = useState(false);

  const loadPlaces = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await placeService.getPlacesForManager();
      setPlaces(data);
    } catch (err) {
      console.error("Lỗi khi tải danh sách địa điểm:", err);
      setPlaces([]);
      setLoadError("Không tải được danh sách địa điểm từ hệ thống. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlaces();
  }, [loadPlaces]);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showSuccess = (message: string) => setNotification({ type: "success", message });
  const showError = (message: string) => setNotification({ type: "error", message });

  const refresh = async () => {
    notifyPlacesChanged();
    await loadPlaces();
  };

  // Lỗi được ném lại để PlaceFormModal hiển thị trong form và giữ nguyên modal.
  const handleSave = async (payload: PlaceInputPayload) => {
    if (editingPlace) {
      await placeService.updatePlace(editingPlace.id, payload);
      showSuccess(`Đã cập nhật thông tin địa điểm "${payload.name}" thành công!`);
    } else {
      await placeService.createPlace(payload);
      showSuccess(`Đã thêm mới địa điểm "${payload.name}" thành công!`);
    }
    await refresh();
  };

  const handleToggleStatus = async (place: DestinationPlace) => {
    try {
      await placeService.toggleStatus(place.id);
      showSuccess(
        `Đã ${place.status === "OPEN" ? "ẩn" : "mở hiển thị"} địa điểm "${place.name}" thành công!`
      );
      await refresh();
    } catch (err: any) {
      showError(err.message || "Lỗi khi thay đổi trạng thái địa điểm.");
    }
  };

  const handleHide = async (place: DestinationPlace) => {
    if (
      !confirm(
        `Địa điểm "${place.name}" sẽ được chuyển sang trạng thái Đang Ẩn (dữ liệu vẫn được giữ lại). Tiếp tục?`
      )
    ) {
      return;
    }
    try {
      await placeService.deletePlace(place.id);
      showSuccess(`Đã ẩn địa điểm "${place.name}". Bạn có thể xem lại trong tab Đang Ẩn.`);
      await refresh();
    } catch (err: any) {
      showError(err.message || "Lỗi khi ẩn địa điểm.");
    }
  };

  const handleConfirmPermanentDelete = async () => {
    const target = permanentDeleteTarget;
    if (!target) return;
    setPermanentDeleteLoading(true);
    try {
      await placeService.deletePlacePermanently(target.id);
      showSuccess(`Đã xóa vĩnh viễn địa điểm "${target.name}" thành công!`);
      await refresh();
    } catch (err: any) {
      showError(
        err instanceof ApiError && err.code === "PLACE_IN_USE"
          ? `Không thể xóa địa điểm "${target.name}" vì đang được gắn với một hoặc nhiều tour.`
          : err.message || "Lỗi khi xóa vĩnh viễn địa điểm."
      );
    } finally {
      setPermanentDeleteLoading(false);
      setPermanentDeleteTarget(null);
    }
  };

  // Lọc
  const filteredPlaces = places.filter((p) => {
    if (searchKeyword.trim()) {
      const q = searchKeyword.trim().toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchProv = (p.province ?? "").toLowerCase().includes(q);
      if (!matchName && !matchProv) return false;
    }
    if (regionFilter !== "ALL" && p.region !== regionFilter) return false;
    if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
    return true;
  });

  const totalPages = Math.ceil(filteredPlaces.length / pageSize) || 1;
  const paginatedPlaces = filteredPlaces.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Sau khi xóa hàng cuối của một trang, quay về trang cuối còn dữ liệu
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const totalOpen = places.filter((p) => p.status === "OPEN").length;
  const totalHidden = places.filter((p) => p.status === "HIDDEN").length;

  return (
    <div className="space-y-6">
      {/* 1. Breadcrumb & Title */}
      <div className="admin-page-title-box">
        <h1 className="admin-page-title">Quản Lý Địa Điểm Tham Quan</h1>
        <div className="admin-breadcrumb">
          <Link href="/manager/tours">Trang chủ</Link>
          <span>/</span>
          <span>Quản lý tour</span>
          <span>/</span>
          <span className="current">Địa điểm du lịch</span>
        </div>
      </div>

      {/* Thông báo Flash Notification */}
      {notification && (
        <div
          className={`rounded-2xl p-4 text-xs font-bold flex items-center justify-between animate-in fade-in ${
            notification.type === "success"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-rose-50 border border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === "success" ? (
              <CheckCircle2 size={16} className="text-emerald-600" />
            ) : (
              <AlertTriangle size={16} className="text-rose-600" />
            )}
            <span>{notification.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="text-slate-400 hover:text-slate-600"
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
            type="button"
            onClick={loadPlaces}
            className="flex items-center gap-1 text-rose-600 hover:text-rose-800"
          >
            <RotateCw size={14} /> Thử lại
          </button>
        </div>
      )}

      {/* 2. STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1 */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-5 text-white shadow-sm flex justify-between items-center">
          <div>
            <div className="text-xs uppercase font-bold text-blue-100 tracking-wider">TỔNG SỐ ĐỊA ĐIỂM</div>
            <div className="text-2xl font-extrabold mt-1">{places.length} Địa Điểm</div>
            <div className="text-xs text-blue-200 mt-1 flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-300"></span> Gồm cả địa điểm đang ẩn
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
            <Compass size={24} className="text-white" />
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl p-5 text-white shadow-sm flex justify-between items-center">
          <div>
            <div className="text-xs uppercase font-bold text-emerald-100 tracking-wider">ĐANG KHAI THÁC TOUR</div>
            <div className="text-2xl font-extrabold mt-1">{totalOpen} Đang Khai Thác</div>
            <div className="text-xs text-emerald-200 mt-1 flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-300"></span> Xuất hiện khi tạo tour
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
            <Mountain size={24} className="text-white" />
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl p-5 text-white shadow-sm flex justify-between items-center">
          <div>
            <div className="text-xs uppercase font-bold text-amber-100 tracking-wider">ĐANG ẨN / TẠM DỪNG</div>
            <div className="text-2xl font-extrabold mt-1">{totalHidden} Đang Ẩn</div>
            <div className="text-xs text-amber-200 mt-1 flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-300"></span> Được bảo lưu an toàn trong DB
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
            <FolderTree size={24} className="text-white" />
          </div>
        </div>
      </div>

      {/* 3. MAIN TABLE CARD */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {/* Header Bar with Filters */}
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TreePine size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Danh Sách Địa Điểm Tham Quan Du Lịch</h3>
              <p className="text-xs text-slate-400">Thêm mới, chỉnh sửa, ẩn / hiện và xóa địa điểm cho các tuyến tour.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative min-w-[200px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => {
                  setSearchKeyword(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Tìm địa điểm, tỉnh thành..."
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 hover:bg-white focus:bg-white focus:outline-none focus:border-teal-500 transition"
              />
            </div>

            {/* Filter Vùng Miền */}
            <select
              value={regionFilter}
              onChange={(e) => {
                setRegionFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 bg-slate-50/50 hover:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
            >
              <option value="ALL">Tất Cả Vùng Miền</option>
              <option value="MIỀN BẮC">Miền Bắc</option>
              <option value="MIỀN TRUNG">Miền Trung</option>
              <option value="MIỀN NAM">Miền Nam</option>
            </select>

            {/* Nút Thêm Địa Điểm Mới */}
            <button
              onClick={() => {
                setEditingPlace(null);
                setIsModalOpen(true);
              }}
              className="flex items-center gap-1.5 bg-[#006b5b] hover:bg-[#005448] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
            >
              <Plus size={15} />
              <span>Thêm Địa Điểm Mới</span>
            </button>
          </div>
        </div>

        {/* Tabs trạng thái */}
        <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setStatusFilter("ALL");
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                statusFilter === "ALL" ? "bg-white text-slate-800 shadow-xs" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Tất Cả ({places.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("OPEN");
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                statusFilter === "OPEN" ? "bg-emerald-600 text-white shadow-xs" : "text-slate-500 hover:text-emerald-700"
              }`}
            >
              Đang Mở ({totalOpen})
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("HIDDEN");
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                statusFilter === "HIDDEN" ? "bg-amber-500 text-white shadow-xs" : "text-slate-500 hover:text-amber-700"
              }`}
            >
              Đang Ẩn ({totalHidden})
            </button>
          </div>
          <div className="text-xs text-slate-500 font-semibold">
            Hiển thị: <span className="text-teal-700 font-bold">{filteredPlaces.length} Địa điểm</span>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4 w-12 text-center">STT</th>
                <th className="py-3 px-4 min-w-[260px]">Địa Điểm Tham Quan</th>
                <th className="py-3 px-4 min-w-[140px]">Tỉnh Thành / Vùng</th>
                <th className="py-3 px-4 text-center w-28">Số Tour</th>
                <th className="py-3 px-4 text-center w-32">Trạng Thái</th>
                <th className="py-3 px-4 text-center w-36">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Đang tải danh sách địa điểm tham quan...
                  </td>
                </tr>
              ) : filteredPlaces.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Không tìm thấy địa điểm nào phù hợp với bộ lọc.
                  </td>
                </tr>
              ) : (
                paginatedPlaces.map((place, index) => {
                  const isOpen = place.status === "OPEN";
                  return (
                    <tr key={place.id} className="hover:bg-slate-50/80 transition-colors group">
                      {/* STT */}
                      <td className="py-4 px-4 text-center font-bold text-slate-400">
                        #{(currentPage - 1) * pageSize + index + 1}
                      </td>

                      {/* Địa Điểm Tham Quan */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-100 bg-slate-100">
                            <Image
                              src={place.imageUrl || DEFAULT_THUMBNAIL}
                              alt={place.name}
                              fill
                              unoptimized
                              className={`object-cover ${isOpen ? "" : "grayscale opacity-70"}`}
                              sizes="48px"
                            />
                          </div>
                          <div>
                            <div
                              className={`font-bold text-[13px] transition-colors ${
                                isOpen
                                  ? "text-slate-800 group-hover:text-teal-700"
                                  : "text-slate-500 line-through"
                              }`}
                            >
                              {place.name}
                            </div>
                            <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1 max-w-sm">
                              {place.description}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Tỉnh Thành / Vùng */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1 font-semibold text-slate-700">
                          <MapPin size={13} className="text-rose-500 shrink-0" />
                          <span>{place.province || "Chưa cập nhật"}</span>
                        </div>
                        <div className="mt-1">
                          {place.region ? (
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                                place.region === "MIỀN BẮC"
                                  ? "bg-teal-50 text-teal-600 border border-teal-100"
                                  : place.region === "MIỀN TRUNG"
                                  ? "bg-amber-50 text-amber-600 border border-amber-100"
                                  : "bg-indigo-50 text-indigo-600 border border-indigo-100"
                              }`}
                            >
                              {place.region}
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-400 border border-slate-200">
                              Chưa có vùng
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Số Tour */}
                      <td className="py-4 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-extrabold text-[11px] border border-emerald-200">
                          🌿 {place.tourCount} TOUR
                        </span>
                      </td>

                      {/* Trạng Thái */}
                      <td className="py-4 px-4 text-center">
                        {isOpen ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">
                            ● ĐANG MỞ
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md">
                            ○ ĐANG ẨN
                          </span>
                        )}
                      </td>

                      {/* Thao Tác */}
                      <td className="py-4 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => {
                              setEditingPlace(place);
                              setIsModalOpen(true);
                            }}
                            className="flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-teal-700 text-[11px] font-semibold transition"
                            title="Sửa địa điểm"
                          >
                            <Edit3 size={13} />
                            <span>Sửa</span>
                          </button>
                          <button
                            onClick={() => handleToggleStatus(place)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 transition"
                            title={isOpen ? "Ẩn địa điểm" : "Mở địa điểm"}
                          >
                            {isOpen ? <Eye size={13} /> : <EyeOff size={13} />}
                          </button>
                          {isOpen ? (
                            <button
                              onClick={() => handleHide(place)}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition"
                              title="Ẩn địa điểm"
                            >
                              <Trash2 size={13} />
                            </button>
                          ) : (
                            <button
                              onClick={() => setPermanentDeleteTarget(place)}
                              className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:border-rose-300 transition"
                              title={
                                place.tourCount > 0
                                  ? `Đang gắn với ${place.tourCount} tour — không thể xóa vĩnh viễn`
                                  : "Xóa vĩnh viễn"
                              }
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Phân Trang */}
        <div className="p-4 border-t border-slate-100">
          <ManagerPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredPlaces.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setCurrentPage(1);
            }}
            pageSizeOptions={[5, 10, 20]}
          />
        </div>
      </div>

      {/* MODAL THÊM / SỬA ĐỊA ĐIỂM */}
      <PlaceFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        place={editingPlace}
      />

      {/* MODAL XÁC NHẬN XÓA VĨNH VIỄN */}
      <PermanentDeleteModal
        isOpen={permanentDeleteTarget !== null}
        title="Xác Nhận Xóa Vĩnh Viễn Địa Điểm"
        itemLabel="Địa điểm"
        itemName={permanentDeleteTarget?.name ?? ""}
        note="Lưu ý: chỉ có thể xóa vĩnh viễn khi địa điểm không gắn với bất kỳ tour nào."
        loading={permanentDeleteLoading}
        onClose={() => setPermanentDeleteTarget(null)}
        onConfirm={handleConfirmPermanentDelete}
      />
    </div>
  );
}
