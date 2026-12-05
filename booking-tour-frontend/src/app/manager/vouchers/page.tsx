"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, CirclePlus, TicketPercent, X } from "lucide-react";
import ManagerPagination from "@/components/shared/ManagerPagination";
import { tourManagementService } from "@/features/tours/services/tourManagementService";
import type { TourCard } from "@/features/tours/types/tour";
import VoucherDeleteModal from "@/features/vouchers/components/VoucherDeleteModal";
import VoucherFilterBar, {
  type DiscountTypeFilter,
  type StatusFilter,
} from "@/features/vouchers/components/VoucherFilterBar";
import VoucherFormModal from "@/features/vouchers/components/VoucherFormModal";
import VoucherStatsCards from "@/features/vouchers/components/VoucherStatsCards";
import VoucherTable from "@/features/vouchers/components/VoucherTable";
import { voucherService } from "@/features/vouchers/services/voucherService";
import type { Voucher, VoucherFormValues } from "@/features/vouchers/types/voucher";
import { getVoucherStatus, toVoucherPayload } from "@/features/vouchers/utils/voucherUtils";
import { getErrorMessage } from "@/lib/utils/error";
import { ApiError } from "@/types/api";

export default function ManagerVouchersPage() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [tours, setTours] = useState<TourCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  // One "now" per load, so every status on screen is computed against the same moment.
  const [now, setNow] = useState(() => new Date());

  const [selectedTourId, setSelectedTourId] = useState("ALL");
  const [discountTypeFilter, setDiscountTypeFilter] = useState<DiscountTypeFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deletingVoucher, setDeletingVoucher] = useState<Voucher | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [togglingId, setTogglingId] = useState<number | null>(null);

  const fetchData = useCallback(async () => {
    const [voucherResult, toursList] = await Promise.all([
      voucherService.getVouchersForManager().then(
        (list) => ({ ok: true as const, list }),
        (error: unknown) => ({ ok: false as const, error }),
      ),
      // A tour error must not block the voucher list.
      tourManagementService.getTours({}).catch(() => [] as TourCard[]),
    ]);

    return { voucherResult, toursList };
  }, []);

  const applyData = useCallback((data: Awaited<ReturnType<typeof fetchData>>) => {
    const { voucherResult, toursList } = data;
    setTours(toursList);
    setNow(new Date());

    if (voucherResult.ok) {
      setVouchers(voucherResult.list);
      setLoadError(null);
    } else {
      setVouchers([]);
      setLoadError(getErrorMessage(voucherResult.error, "Không tải được danh sách mã khuyến mãi."));
    }

    setLoading(false);
  }, []);

  // "Làm Mới" button.
  const reloadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    applyData(await fetchData());
  }, [fetchData, applyData]);

  // First load: `loading` starts as true, so nothing is set until the data arrives.
  useEffect(() => {
    let cancelled = false;
    fetchData().then((data) => {
      if (!cancelled) applyData(data);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchData, applyData]);

  useEffect(() => {
    if (!actionSuccess) return;
    const timer = setTimeout(() => setActionSuccess(null), 4000);
    return () => clearTimeout(timer);
  }, [actionSuccess]);

  useEffect(() => {
    if (!actionError) return;
    const timer = setTimeout(() => setActionError(null), 5000);
    return () => clearTimeout(timer);
  }, [actionError]);

  const tourNames = useMemo(() => new Map(tours.map((tour) => [tour.id, tour.title])), [tours]);
  const tourNameOf = useCallback(
    (voucher: Voucher) => voucher.tourName ?? tourNames.get(voucher.tourId) ?? `Tour #${voucher.tourId}`,
    [tourNames],
  );

  // Stats always use every voucher, not the filtered list.
  const stats = useMemo(() => {
    const counts = { RUNNING: 0, UPCOMING: 0, EXPIRED: 0, USED_UP: 0, PAUSED: 0 };
    let totalUsed = 0;
    for (const voucher of vouchers) {
      counts[getVoucherStatus(voucher, now)] += 1;
      totalUsed += voucher.usedCount;
    }
    return {
      runningCount: counts.RUNNING,
      upcomingCount: counts.UPCOMING,
      inactiveCount: counts.PAUSED + counts.EXPIRED + counts.USED_UP,
      totalUsed,
      totalCount: vouchers.length,
    };
  }, [vouchers, now]);

  const filteredVouchers = useMemo(
    () =>
      vouchers.filter((voucher) => {
        if (selectedTourId !== "ALL" && String(voucher.tourId) !== selectedTourId) return false;
        if (discountTypeFilter !== "ALL" && voucher.voucherType !== discountTypeFilter) return false;
        if (statusFilter !== "ALL" && getVoucherStatus(voucher, now) !== statusFilter) return false;
        return true;
      }),
    [vouchers, selectedTourId, discountTypeFilter, statusFilter, now],
  );

  const totalPages = Math.max(1, Math.ceil(filteredVouchers.length / pageSize));
  const page = Math.min(currentPage, totalPages);
  const startIndex = (page - 1) * pageSize;
  const pagedVouchers = filteredVouchers.slice(startIndex, startIndex + pageSize);
  const isFiltered =
    selectedTourId !== "ALL" || discountTypeFilter !== "ALL" || statusFilter !== "ALL";

  const openCreateModal = () => {
    setEditingVoucher(null);
    setFormError(null);
    setIsFormOpen(true);
  };

  const openEditModal = (voucher: Voucher) => {
    setEditingVoucher(voucher);
    setFormError(null);
    setIsFormOpen(true);
  };

  const closeFormModal = useCallback(() => setIsFormOpen(false), []);

  const handleFormSubmit = async (values: VoucherFormValues) => {
    const payload = toVoucherPayload(values);
    console.log(">>>DATA: ",payload)
    setSaving(true);
    setFormError(null);

    try {
      if (editingVoucher) {
        const updated = await voucherService.updateVoucher(editingVoucher.id, payload);
        setVouchers((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
        setActionSuccess(`Đã cập nhật mã "${updated.voucherCode}".`);
      } else {
        const created = await voucherService.createVoucher(payload);
        setVouchers((prev) => [created, ...prev]);
        setCurrentPage(1);
        setActionSuccess(`Đã tạo mã khuyến mãi "${created.voucherCode}" thành công!`);
      }
      setIsFormOpen(false);
    } catch (error: unknown) {
      if (error instanceof ApiError && error.code === "VOUCHER_CODE_EXISTS") {
        setFormError(`Mã "${payload.voucherCode}" đã tồn tại, vui lòng chọn mã khác.`);
      } else {
        setFormError(getErrorMessage(error, "Không thể lưu mã khuyến mãi. Vui lòng thử lại."));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (voucher: Voucher) => {
    if (togglingId !== null) return;
    setTogglingId(voucher.id);

    try {
      const toggled = await voucherService.toggleStatus(voucher.id);
      setVouchers((prev) => prev.map((v) => (v.id === toggled.id ? toggled : v)));
      setActionSuccess(
        toggled.isActive
          ? `Đã kích hoạt lại mã "${toggled.voucherCode}".`
          : `Đã tạm dừng mã "${toggled.voucherCode}".`,
      );
    } catch (error: unknown) {
      setActionError(getErrorMessage(error, "Không thể đổi trạng thái mã khuyến mãi."));
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingVoucher) return;
    setDeleteLoading(true);

    try {
      await voucherService.deleteVoucher(deletingVoucher.id);
      setVouchers((prev) => prev.filter((v) => v.id !== deletingVoucher.id));
      setActionSuccess(`Đã xóa mã "${deletingVoucher.voucherCode}".`);
    } catch (error: unknown) {
      setActionError(getErrorMessage(error, "Không thể xóa mã khuyến mãi."));
    } finally {
      setDeleteLoading(false);
      setDeletingVoucher(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="admin-page-title-box" style={{ marginBottom: 0 }}>
          <h1 className="admin-page-title">Quản Lý Khuyến Mãi &amp; Mã Giảm Giá</h1>
          <div className="admin-breadcrumb">
            <Link href="/">Trang chủ</Link>
            <span>/</span>
            <Link href="/manager/tours">Quản lý tour</Link>
            <span>/</span>
            <span className="current">Chương trình khuyến mãi</span>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="flex items-center gap-2 px-5 py-3 bg-[#0f766e] hover:bg-[#115e59] text-white rounded-xl text-sm font-bold shadow-sm transition-all cursor-pointer"
        >
          <CirclePlus size={18} /> Tạo Mã Khuyến Mãi Mới
        </button>
      </div>

      {actionSuccess && (
        <div
          role="status"
          className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-bold text-emerald-800 flex items-center justify-between animate-in fade-in"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-600" />
            <span>{actionSuccess}</span>
          </div>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={() => setActionSuccess(null)}
            className="text-emerald-500 hover:text-emerald-700 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {(actionError || loadError) && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs font-bold text-rose-800 flex items-center justify-between animate-in fade-in"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-rose-600" />
            <span>{actionError ?? loadError}</span>
          </div>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={() => {
              setActionError(null);
              setLoadError(null);
            }}
            className="text-rose-500 hover:text-rose-700 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <VoucherStatsCards {...stats} />

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-4 p-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-slate-800">
              <TicketPercent size={20} className="text-teal-700" />
              <h2 className="text-base font-extrabold">Danh Sách Mã Khuyến Mãi &amp; Voucher Giảm Giá</h2>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Thiết lập chiết khấu theo %, số tiền cố định, thời hạn và số lượng sử dụng.
            </p>
          </div>

          <VoucherFilterBar
            tours={tours}
            selectedTourId={selectedTourId}
            onTourChange={(id) => {
              setSelectedTourId(id);
              setCurrentPage(1);
            }}
            discountType={discountTypeFilter}
            onDiscountTypeChange={(value) => {
              setDiscountTypeFilter(value);
              setCurrentPage(1);
            }}
            status={statusFilter}
            onStatusChange={(value) => {
              setStatusFilter(value);
              setCurrentPage(1);
            }}
            loading={loading}
            onRefresh={reloadData}
          />
        </div>

        <VoucherTable
          loading={loading}
          vouchers={pagedVouchers}
          startIndex={startIndex}
          filtered={isFiltered}
          tourNameOf={tourNameOf}
          togglingId={togglingId}
          now={now}
          onEdit={openEditModal}
          onToggle={handleToggle}
          onDelete={setDeletingVoucher}
        />

        <div className="p-4 border-t border-slate-100">
          <ManagerPagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={filteredVouchers.length}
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

      {isFormOpen && (
        <VoucherFormModal
          key={editingVoucher?.id ?? "new"}
          editing={editingVoucher}
          tours={tours}
          saving={saving}
          serverError={formError}
          onClose={closeFormModal}
          onSubmit={handleFormSubmit}
        />
      )}

      <VoucherDeleteModal
        voucher={deletingVoucher}
        loading={deleteLoading}
        onClose={() => setDeletingVoucher(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
