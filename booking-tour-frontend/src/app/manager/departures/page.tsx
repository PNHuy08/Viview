"use client";

import {
  TOUR_NOT_ACTIVE_MESSAGE,
  canCreateDepartureFor,
  departureErrorMessage,
  departureLengthError,
} from "@/features/tours/utils/departureRules";
import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { tourManagementService } from "@/features/tours/services/tourManagementService";
import type { TourCard, TourGuide } from "@/features/tours/types/tour";
import ManagerPagination from "@/components/shared/ManagerPagination";
import { isDepartureUpcoming } from "@/lib/utils/date";
import { Plus, CheckCircle2, AlertTriangle, X } from "lucide-react";
import {
  type DepartureRow,
  getStoredMeta,
  saveStoredMeta,
  toLocalDateString,
  toLocalTimeString,
  combineDateTimeToIso,
  calculateEndDate,
  generateDefaultCode,
} from "./types/departureManager";
import DepartureStatsCards from "./components/DepartureStatsCards";
import DepartureFilterBar from "./components/DepartureFilterBar";
import DepartureTable from "./components/DepartureTable";
import DepartureFormModal from "./components/DepartureFormModal";
import DepartureDeleteModal from "./components/DepartureDeleteModal";

export default function ManagerDeparturesPage() {
  const searchParams = useSearchParams();
  const initialTourId = searchParams.get("tourId") || "ALL";

  const [tours, setTours] = useState<TourCard[]>([]);
  const [departureRows, setDepartureRows] = useState<DepartureRow[]>([]);
  const [selectedTourId, setSelectedTourId] = useState<string>(initialTourId);
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [timeFilter, setTimeFilter] = useState<"UPCOMING" | "ALL" | "PAST">("UPCOMING");
  const [loading, setLoading] = useState(true);

  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Flash notifications
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Modal Add / Edit Departure
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<DepartureRow | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Form State
  const [formTourId, setFormTourId] = useState<number>(0);
  const [formCode, setFormCode] = useState<string>("");
  const [formPrice, setFormPrice] = useState<string>("");
  const [formStartDate, setFormStartDate] = useState<string>("");
  const [formStartTime, setFormStartTime] = useState<string>("08:00");
  const [formEndDate, setFormEndDate] = useState<string>("");
  const [formEndTime, setFormEndTime] = useState<string>("18:00");
  const [formCapacity, setFormCapacity] = useState<number>(20);
  const [formAvailableSeats, setFormAvailableSeats] = useState<number>(20);
  const [formTourGuideId, setFormTourGuideId] = useState<string>("");
  const [formStatus, setFormStatus] = useState<string>("OPEN");
  const [formPickupNote, setFormPickupNote] = useState<string>("");

  // Modal Delete Confirmation
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingRow, setDeletingRow] = useState<DepartureRow | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Quick Action Loading (Toggle Lock/Unlock)
  const [togglingDepId, setTogglingDepId] = useState<number | null>(null);

  const [guides, setGuides] = useState<TourGuide[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [toursList, guideList] = await Promise.all([
        tourManagementService.getTours({}),
        tourManagementService.getTourGuides().catch(() => [] as TourGuide[]),
      ]);
      setTours(toursList);
      setGuides(guideList);

      const rows: DepartureRow[] = [];
      await Promise.all(
        toursList.map(async (tour) => {
          try {
            const deps = await tourManagementService.getDepartures(tour.id);
            deps.forEach((dep, idx) => {
              const meta = getStoredMeta(dep.id);
              const defaultCode = `DEP-${tour.tourCode}-${idx + 1}`;
              const assignedGuideId = dep.tourGuideId ?? meta?.tourGuideId;
              const assignedGuide = guideList.find((g) => g.id === assignedGuideId);

              rows.push({
                tour,
                departure: dep,
                code: meta?.code || defaultCode,
                price: meta?.price !== undefined ? meta.price : tour.price,
                availableSeats:
                  meta?.availableSeats !== undefined ? meta.availableSeats : dep.capacity || 20,
                tourGuideId: assignedGuideId,
                tourGuideName: assignedGuide?.fullName,
                pickupNote: meta?.pickupNote || "",
              });
            });
          } catch {
            // ignore
          }
        })
      );
      setDepartureRows(rows);
    } catch (err: any) {
      console.error("Lỗi khi tải lịch khởi hành:", err);
      setActionError("Không thể tải danh sách chuyến khởi hành từ máy chủ.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const qTourId = searchParams.get("tourId");
    if (qTourId) {
      setSelectedTourId(qTourId);
    }
  }, [searchParams]);

  useEffect(() => {
    if (actionSuccess) {
      const timer = setTimeout(() => setActionSuccess(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [actionSuccess]);

  useEffect(() => {
    if (actionError) {
      const timer = setTimeout(() => setActionError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [actionError]);

  const openCreateModal = () => {
    setEditingRow(null);
    setModalError(null);

    let defaultTour = tours[0];
    if (selectedTourId !== "ALL" && selectedTourId) {
      const found = tours.find((t) => String(t.id) === selectedTourId);
      if (found) defaultTour = found;
    }

    const initialTourIdVal = defaultTour ? defaultTour.id : 0;
    const tomorrowStr = toLocalDateString();
    const durationDays = defaultTour ? defaultTour.durationDays : 1;
    const calculatedEnd = calculateEndDate(tomorrowStr, durationDays);
    const generatedCode = generateDefaultCode(defaultTour?.tourCode, tomorrowStr);

    setFormTourId(initialTourIdVal);
    setFormCode(generatedCode);
    setFormPrice(defaultTour?.price ? String(defaultTour.price) : "3490000");
    setFormStartDate(tomorrowStr);
    setFormStartTime("08:00");
    setFormEndDate(calculatedEnd);
    setFormEndTime("18:00");
    setFormCapacity(20);
    setFormAvailableSeats(20);
    setFormTourGuideId("");
    setFormStatus("OPEN");
    setFormPickupNote("Tập trung tại điểm đón lúc 07:00 sáng.");

    setIsModalOpen(true);
  };

  const openEditModal = (row: DepartureRow) => {
    setEditingRow(row);
    setModalError(null);

    setFormTourId(row.tour.id);
    setFormCode(row.code);
    setFormPrice(row.price ? String(row.price) : String(row.tour.price || ""));
    setFormStartDate(toLocalDateString(row.departure.startAt));
    setFormStartTime(toLocalTimeString(row.departure.startAt));
    setFormEndDate(toLocalDateString(row.departure.endAt || row.departure.startAt));
    setFormEndTime(toLocalTimeString(row.departure.endAt || row.departure.startAt));
    setFormCapacity(row.departure.capacity || 20);
    setFormAvailableSeats(row.availableSeats ?? row.departure.capacity ?? 20);
    setFormTourGuideId(row.tourGuideId ? String(row.tourGuideId) : "");
    setFormStatus(row.departure.status || "OPEN");
    setFormPickupNote(row.pickupNote || "");

    setIsModalOpen(true);
  };

  const handleTourChangeInModal = (newTourId: number) => {
    setFormTourId(newTourId);
    const selectedTour = tours.find((t) => t.id === newTourId);
    if (selectedTour) {
      if (formStartDate) {
        setFormEndDate(calculateEndDate(formStartDate, selectedTour.durationDays));
      }
      if (selectedTour.price) {
        setFormPrice(String(selectedTour.price));
      }
      if (!editingRow) {
        setFormCode(generateDefaultCode(selectedTour.tourCode, formStartDate));
      }
    }
  };

  const handleStartDateChange = (newStartDate: string) => {
    setFormStartDate(newStartDate);
    const selectedTour = tours.find((t) => t.id === formTourId);
    if (selectedTour && newStartDate) {
      setFormEndDate(calculateEndDate(newStartDate, selectedTour.durationDays));
      if (!editingRow && !formCode.includes("-MANUAL-")) {
        setFormCode(generateDefaultCode(selectedTour.tourCode, newStartDate));
      }
    }
  };

  const handleCapacityChange = (newCapacity: number) => {
    setFormCapacity(newCapacity);
    if (!editingRow || formAvailableSeats > newCapacity) {
      setFormAvailableSeats(newCapacity);
    }
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTourId) {
      setModalError("Vui lòng chọn Tour du lịch áp dụng.");
      return;
    }
    if (!formStartDate) {
      setModalError("Vui lòng chọn ngày bắt đầu khởi hành.");
      return;
    }
    if (!formEndDate) {
      setModalError("Vui lòng chọn ngày kết thúc.");
      return;
    }
    const lengthError = departureLengthError(
      formStartDate,
      formEndDate,
      tours.find((t) => t.id === formTourId)?.durationDays
    );
    if (lengthError) {
      setModalError(lengthError);
      return;
    }
    if (formCapacity <= 0) {
      setModalError("Sức chứa tối đa phải lớn hơn 0 khách.");
      return;
    }
    if (!formTourGuideId) {
      setModalError("Vui lòng chọn hướng dẫn viên cho chuyến khởi hành.");
      return;
    }
    if (formAvailableSeats < 0 || formAvailableSeats > formCapacity) {
      setModalError("Số chỗ còn mở bán không được lớn hơn sức chứa tối đa.");
      return;
    }

    const startAtIso = combineDateTimeToIso(formStartDate, formStartTime);
    const endAtIso = combineDateTimeToIso(formEndDate, formEndTime);

    if (new Date(endAtIso).getTime() < new Date(startAtIso).getTime()) {
      setModalError("Ngày kết thúc không được sớm hơn ngày khởi hành.");
      return;
    }

    if (!editingRow && !canCreateDepartureFor(tours.find((t) => t.id === formTourId))) {
      setModalError(TOUR_NOT_ACTIVE_MESSAGE);
      return;
    }

    setModalLoading(true);
    setModalError(null);

    const guideIdNum = Number(formTourGuideId);
    const priceNum = formPrice ? Number(formPrice.replace(/\D/g, "")) : undefined;

    try {
      if (editingRow) {
        const updated = await tourManagementService.updateDeparture(
          editingRow.tour.id,
          editingRow.departure.id,
          {
            tourGuideId: guideIdNum,
            capacity: Number(formCapacity),
            startAt: startAtIso,
            endAt: endAtIso,
            status: formStatus,
          }
        );

        saveStoredMeta(updated.id || editingRow.departure.id, {
          code: formCode.trim() || editingRow.code,
          price: priceNum,
          availableSeats: Number(formAvailableSeats),
          tourGuideId: formTourGuideId ? guideIdNum : undefined,
          pickupNote: formPickupNote.trim(),
        });

        setActionSuccess(`Đã cập nhật thành công chuyến đi ${formCode || editingRow.code}!`);
      } else {
        const created = await tourManagementService.createDeparture(formTourId, {
          tourGuideId: guideIdNum,
          capacity: Number(formCapacity),
          startAt: startAtIso,
          endAt: endAtIso,
          status: formStatus,
        });

        if (created && created.id) {
          saveStoredMeta(created.id, {
            code: formCode.trim(),
            price: priceNum,
            availableSeats: Number(formAvailableSeats),
            tourGuideId: formTourGuideId ? guideIdNum : undefined,
            pickupNote: formPickupNote.trim(),
          });
        }

        const selectedTour = tours.find((t) => t.id === formTourId);
        setActionSuccess(
          `Đã tạo thành công chuyến khởi hành mới cho tour "${selectedTour?.title || formTourId}"!`
        );
      }

      setIsModalOpen(false);
      await loadData();
    } catch (err: any) {
      setModalError(
        departureErrorMessage(
          err,
          "Đã xảy ra lỗi khi lưu chuyến khởi hành.",
          (editingRow?.tour ?? tours.find((t) => t.id === formTourId))?.durationDays
        )
      );
    } finally {
      setModalLoading(false);
    }
  };

  const handleToggleLock = async (row: DepartureRow) => {
    const isCurrentlyOpen = row.departure.status === "OPEN";
    const nextStatus = isCurrentlyOpen ? "CLOSED" : "OPEN";

    setTogglingDepId(row.departure.id);
    try {
      const startAtIso = row.departure.startAt || new Date().toISOString();
      const endAtIso = row.departure.endAt || row.departure.startAt || new Date().toISOString();

      await tourManagementService.updateDeparture(row.tour.id, row.departure.id, {
        tourGuideId: row.tourGuideId,
        capacity: row.departure.capacity || 20,
        startAt: startAtIso,
        endAt: endAtIso,
        status: nextStatus,
      });

      setActionSuccess(
        `Đã ${nextStatus === "OPEN" ? "mở nhận khách" : "khóa nhận khách"} cho đoàn ${row.code} (${row.tour.title})!`
      );
      await loadData();
    } catch (err: any) {
      setActionError(err.message || "Không thể thay đổi trạng thái nhận khách.");
    } finally {
      setTogglingDepId(null);
    }
  };

  const openDeleteModal = (row: DepartureRow) => {
    setDeletingRow(row);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingRow) return;
    setDeleteLoading(true);
    try {
      await tourManagementService.deleteDeparture(deletingRow.tour.id, deletingRow.departure.id);
      setActionSuccess(`Đã xóa thành công chuyến khởi hành ${deletingRow.code}!`);
      setIsDeleteModalOpen(false);
      setDeletingRow(null);
      await loadData();
    } catch (err: any) {
      setActionError(err.message || "Không thể xóa chuyến khởi hành này.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredRows = departureRows.filter((row) => {
    const matchTour =
      selectedTourId === "ALL" || !selectedTourId || String(row.tour.id) === selectedTourId;
    const matchKeyword =
      !searchKeyword ||
      row.tour.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      row.code.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      (row.tourGuideName && row.tourGuideName.toLowerCase().includes(searchKeyword.toLowerCase()));
    const isUpcoming = isDepartureUpcoming(row.departure.startAt);
    const matchTime =
      timeFilter === "ALL" ? true : timeFilter === "UPCOMING" ? isUpcoming : !isUpcoming;
    return matchTour && matchKeyword && matchTime;
  });

  const totalPages = Math.ceil(filteredRows.length / pageSize) || 1;
  const paginatedRows = filteredRows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const totalDepartures = departureRows.length;
  const upcomingDeparturesCount = departureRows.filter((r) =>
    isDepartureUpcoming(r.departure.startAt)
  ).length;
  const openDepartures = departureRows.filter(
    (r) => r.departure.status === "OPEN" && isDepartureUpcoming(r.departure.startAt)
  ).length;
  const totalCapacity = departureRows.reduce((sum, r) => sum + (r.departure.capacity || 20), 0);

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Title */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="admin-page-title-box" style={{ marginBottom: 0 }}>
          <h1 className="admin-page-title">Quản Lý Lịch Khởi Hành & Đoàn Khách</h1>
          <div className="admin-breadcrumb">
            <Link href="/manager/tours">Trang chủ</Link>
            <span>/</span>
            <span>Quản lý tour</span>
            <span>/</span>
            <span className="current">Lịch khởi hành</span>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0f766e] hover:bg-[#115e59] text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
        >
          <Plus size={16} /> Thêm Lịch Khởi Hành & Gán HDV
        </button>
      </div>

      {/* Thông Báo Flash Thành Công */}
      {actionSuccess && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-bold text-emerald-800 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-600" />
            <span>{actionSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionSuccess(null)}
            className="text-emerald-500 hover:text-emerald-700 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Thông Báo Flash Lỗi */}
      {actionError && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs font-bold text-rose-800 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-rose-600" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-rose-500 hover:text-rose-700 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* 4 THẺ STAT CARDS */}
      <DepartureStatsCards
        totalDepartures={totalDepartures}
        openDepartures={openDepartures}
        totalCapacity={totalCapacity}
        tourCount={tours.length}
      />

      {/* BỘ LỌC */}
      <DepartureFilterBar
        searchKeyword={searchKeyword}
        onSearchChange={(kw) => {
          setSearchKeyword(kw);
          setCurrentPage(1);
        }}
        selectedTourId={selectedTourId}
        onTourSelect={(tId) => {
          setSelectedTourId(tId);
          setCurrentPage(1);
        }}
        tours={tours}
        timeFilter={timeFilter}
        onTimeFilterChange={(tf) => {
          setTimeFilter(tf);
          setCurrentPage(1);
        }}
        upcomingCount={upcomingDeparturesCount}
        totalCount={totalDepartures}
        onOpenCreateModal={openCreateModal}
      />

      {/* BẢNG DANH SÁCH CHUYẾN KHỞI HÀNH */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <DepartureTable
          loading={loading}
          rows={paginatedRows}
          timeFilter={timeFilter}
          togglingDepId={togglingDepId}
          onEditRow={openEditModal}
          onToggleLock={handleToggleLock}
          onDeleteRow={openDeleteModal}
        />

        {/* Phân Trang */}
        <div className="p-4 border-t border-slate-100">
          <ManagerPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredRows.length}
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

      {/* MODAL THÊM / SỬA LỊCH KHỞI HÀNH & GÁN HDV */}
      <DepartureFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingRow={editingRow}
        tours={tours}
        guides={guides}
        formTourId={formTourId}
        formCode={formCode}
        formPrice={formPrice}
        formStartDate={formStartDate}
        formEndDate={formEndDate}
        formCapacity={formCapacity}
        formAvailableSeats={formAvailableSeats}
        formTourGuideId={formTourGuideId}
        formStatus={formStatus}
        formPickupNote={formPickupNote}
        modalLoading={modalLoading}
        modalError={modalError}
        onTourChange={handleTourChangeInModal}
        onCodeChange={setFormCode}
        onPriceChange={setFormPrice}
        onStartDateChange={handleStartDateChange}
        onEndDateChange={setFormEndDate}
        onCapacityChange={handleCapacityChange}
        onAvailableSeatsChange={setFormAvailableSeats}
        onTourGuideChange={setFormTourGuideId}
        onStatusChange={setFormStatus}
        onPickupNoteChange={setFormPickupNote}
        onSubmit={handleModalSubmit}
      />

      {/* MODAL XÁC NHẬN XÓA CHUYẾN KHỞI HÀNH */}
      <DepartureDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingRow(null);
        }}
        deletingRow={deletingRow}
        deleteLoading={deleteLoading}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}