"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { tourManagementService } from "@/features/tours/services/tourManagementService";
import TourFormModal from "@/features/tours/components/TourFormModal";
import ManagerPagination from "@/components/shared/ManagerPagination";
import PermanentDeleteModal from "@/components/shared/PermanentDeleteModal";
import { ApiError } from "@/types/api";
import {
  TOUR_NOT_ACTIVE_MESSAGE,
  canCreateDepartureFor,
  departureErrorMessage,
  departureLengthError,
} from "@/features/tours/utils/departureRules";
import { formatDateVN } from "@/lib/utils/date";
import type { Category, TourCard, TourGuide, TourStatusValue } from "@/features/tours/types/tour";
import {
  Plus,
  RotateCw,
  CheckCircle2,
  AlertTriangle,
  X,
  PlayCircle,
} from "lucide-react";
import TourFilterBar from "./components/TourFilterBar";
import TourRowItem from "./components/TourRowItem";
import TourDeparturesAccordion, { DepartureWithMeta } from "./components/TourDeparturesAccordion";

const guideNameOf = (guides: TourGuide[], guideId?: number) =>
  guides.find((g) => g.id === guideId)?.fullName;

export default function ManagerToursPage() {
  const [tours, setTours] = useState<TourCard[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedTourId, setExpandedTourId] = useState<number | null>(null);
  const [tourDepartures, setTourDepartures] = useState<Record<number, DepartureWithMeta[]>>({});
  const [depFilterMap, setDepFilterMap] = useState<Record<number, "UPCOMING" | "ALL" | "PAST">>({});

  // Search & Filter
  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "DRAFT" | "INACTIVE">("ALL");

  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Modal Tour
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTour, setEditingTour] = useState<TourCard | null>(null);

  // Lỗi tải danh sách tour (không dùng dữ liệu thay thế)
  const [loadError, setLoadError] = useState<string | null>(null);

  // Xóa vĩnh viễn tour đang Tạm Dừng
  const [permanentDeleteTarget, setPermanentDeleteTarget] = useState<TourCard | null>(null);
  const [permanentDeleteLoading, setPermanentDeleteLoading] = useState(false);

  // Thông báo Flash
  const [actionNotification, setActionNotification] = useState<{
    type: "success" | "warning" | "error";
    message: string;
  } | null>(null);

  // Form Thêm Nhanh Chuyến Khởi Hành
  const [quickStartDate, setQuickStartDate] = useState("");
  const [quickEndDate, setQuickEndDate] = useState("");
  const [quickPrice, setQuickPrice] = useState("");
  const [quickCapacity, setQuickCapacity] = useState(20);
  const [guides, setGuides] = useState<TourGuide[]>([]);
  const [quickGuide, setQuickGuide] = useState(""); // selected tour guide id
  const [addingDeparture, setAddingDeparture] = useState(false);

  const loadTours = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [toursRes, catsRes, guideList] = await Promise.all([
        tourManagementService.getTours({}),
        tourManagementService.getCategoriesForManager().catch(() => [] as Category[]),
        tourManagementService.getTourGuides().catch(() => [] as TourGuide[]),
      ]);
      const list = Array.isArray(toursRes) ? toursRes : (toursRes as any).content || [];
      setTours(list);
      setCategories(catsRes);
      setGuides(guideList);
      setQuickGuide((current) =>
        current && guideList.some((g) => String(g.id) === current)
          ? current
          : guideList[0]
            ? String(guideList[0].id)
            : ""
      );

      const depMap: Record<number, DepartureWithMeta[]> = {};
      await Promise.all(
        list.map(async (tour: TourCard) => {
          try {
            const deps = await tourManagementService.getDepartures(tour.id);
            depMap[tour.id] = deps.map((d) => ({
              ...d,
              guideName: guideNameOf(guideList, d.tourGuideId),
              bookedSeats: 0,
              availableSeats: d.capacity || 20,
              price: tour.price,
            }));
          } catch {
            depMap[tour.id] = [];
          }
        })
      );
      setTourDepartures(depMap);
    } catch (err: any) {
      setLoadError(err?.message || "Không thể tải danh sách tour. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTours();
  }, [loadTours]);

  useEffect(() => {
    if (actionNotification) {
      const timer = setTimeout(() => setActionNotification(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [actionNotification]);

  const getNextSaturday = (weeksAhead = 0) => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysUntilSaturday = (6 - dayOfWeek + 7) % 7 + weeksAhead * 7;
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + (daysUntilSaturday === 0 && weeksAhead === 0 ? 7 : daysUntilSaturday));
    const y = targetDate.getFullYear();
    const m = String(targetDate.getMonth() + 1).padStart(2, "0");
    const d = String(targetDate.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const calculateEndDate = (startDateStr: string, durationDays: number) => {
    if (!startDateStr) return "";
    const match = startDateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
    let start: Date;
    if (match) {
      start = new Date(parseInt(match[1], 10), parseInt(match[2], 10) - 1, parseInt(match[3], 10));
    } else {
      start = new Date(startDateStr);
    }
    if (isNaN(start.getTime())) return "";
    const end = new Date(start);
    end.setDate(start.getDate() + Math.max(0, durationDays - 1));
    const resY = end.getFullYear();
    const resM = String(end.getMonth() + 1).padStart(2, "0");
    const resD = String(end.getDate()).padStart(2, "0");
    return `${resY}-${resM}-${resD}`;
  };

  const handleApplyDateSuggestion = (weeksAhead: number, durationDays: number) => {
    const start = getNextSaturday(weeksAhead);
    setQuickStartDate(start);
    setQuickEndDate(calculateEndDate(start, durationDays));
  };

  const toggleExpand = async (tour: TourCard) => {
    if (expandedTourId === tour.id) {
      setExpandedTourId(null);
      return;
    }
    setExpandedTourId(tour.id);
    setQuickPrice(String(tour.price || 3490000));
    setQuickCapacity(20);
    const initialStart = getNextSaturday(1);
    setQuickStartDate(initialStart);
    setQuickEndDate(calculateEndDate(initialStart, tour.durationDays || 3));

    if (!tourDepartures[tour.id] || tourDepartures[tour.id].length === 0) {
      try {
        const departures = await tourManagementService.getDepartures(tour.id);
        const mapped: DepartureWithMeta[] = departures.map((d) => ({
          ...d,
          guideName: guideNameOf(guides, d.tourGuideId),
          bookedSeats: 0,
          availableSeats: d.capacity || 20,
          price: tour.price || 3490000,
        }));
        setTourDepartures((prev) => ({ ...prev, [tour.id]: mapped }));
      } catch (e) {
        console.error("Lỗi tải departures:", e);
      }
    }
  };

  const handleQuickChangeStatus = async (tour: TourCard, targetStatus: TourStatusValue) => {
    try {
      await tourManagementService.updateTourStatus(tour.id, targetStatus);
      setActionNotification({
        type: "success",
        message: `Đã chuyển trạng thái tour "${tour.title}" sang "${
          targetStatus === "ACTIVE" ? "Hoạt động (Mở bán)" : targetStatus === "DRAFT" ? "Bản nháp" : "Tạm dừng"
        }" thành công!`,
      });
      await loadTours();
    } catch (err: any) {
      setActionNotification({
        type: "error",
        message: err.message || "Lỗi khi cập nhật trạng thái tour.",
      });
    }
  };

  const handleAddQuickDeparture = async (tourId: number) => {
    if (!quickStartDate || !quickEndDate) {
      alert("Vui lòng chọn ngày khởi hành");
      return;
    }
    const lengthError = departureLengthError(
      quickStartDate,
      quickEndDate,
      tours.find((t) => t.id === tourId)?.durationDays
    );
    if (lengthError) {
      setActionNotification({ type: "error", message: lengthError });
      return;
    }
    if (!quickGuide) {
      alert("Vui lòng chọn hướng dẫn viên");
      return;
    }
    if (!canCreateDepartureFor(tours.find((t) => t.id === tourId))) {
      setActionNotification({ type: "error", message: TOUR_NOT_ACTIVE_MESSAGE });
      return;
    }
    setAddingDeparture(true);
    try {
      // Vietnam time (+07:00): the backend checks the departure length on Vietnam dates.
      const startIso = new Date(quickStartDate + "T07:00:00+07:00").toISOString();
      const endIso = new Date(quickEndDate + "T18:00:00+07:00").toISOString();
      await tourManagementService.createDeparture(tourId, {
        tourGuideId: Number(quickGuide),
        capacity: quickCapacity || 20,
        startAt: startIso,
        endAt: endIso,
        status: "OPEN",
      });

      const updated = await tourManagementService.getDepartures(tourId);
      const mapped: DepartureWithMeta[] = updated.map((d) => ({
        ...d,
        guideName: guideNameOf(guides, d.tourGuideId),
        bookedSeats: 0,
        availableSeats: d.capacity || 20,
        price: Number(quickPrice) || 3490000,
      }));
      setTourDepartures((prev) => ({ ...prev, [tourId]: mapped }));
      setActionNotification({
        type: "success",
        message: "Đã thêm thành công chuyến khởi hành mới cho tour!",
      });
    } catch (err: any) {
      setActionNotification({
        type: "error",
        message: departureErrorMessage(
          err,
          "Lỗi khi thêm chuyến khởi hành.",
          tours.find((t) => t.id === tourId)?.durationDays
        ),
      });
    } finally {
      setAddingDeparture(false);
    }
  };

  const handleDeleteDeparture = async (tourId: number, depId?: number) => {
    if (!depId) return;
    if (!confirm("Bạn có chắc muốn xóa chuyến khởi hành này?")) return;
    try {
      await tourManagementService.deleteDeparture(tourId, depId);
      const updated = await tourManagementService.getDepartures(tourId);
      const mapped: DepartureWithMeta[] = updated.map((d) => ({
        ...d,
        guideName: guideNameOf(guides, d.tourGuideId),
        bookedSeats: 0,
        availableSeats: d.capacity || 20,
        price: 3490000,
      }));
      setTourDepartures((prev) => ({ ...prev, [tourId]: mapped }));
      setActionNotification({
        type: "success",
        message: "Đã xóa chuyến khởi hành thành công!",
      });
    } catch {
      setTourDepartures((prev) => ({
        ...prev,
        [tourId]: (prev[tourId] || []).filter((d) => d.id !== depId),
      }));
    }
  };

  const handleSaveTour = async (payload: any) => {
    if (editingTour) {
      const updated = await tourManagementService.updateTour(editingTour.id, payload);
      setActionNotification({
        type: "success",
        message: `Đã cập nhật thông tin tour "${payload.title}" thành công!`,
      });
      await loadTours();
      return updated;
    } else {
      const created = await tourManagementService.createTour(payload);
      await loadTours();
      if (created?.id) {
        setTourDepartures((prev) => ({ ...prev, [created.id]: [] }));
        setExpandedTourId(created.id);

        // TODO(next task): auto-creating departures from the tour form is removed; new tours start without
        // departures and the manager adds them in the Tour Departure feature (generator moves there):
        // if (payload.generatedDepartures && payload.generatedDepartures.length > 0) {
        //   try {
        //     const guideId = Number(quickGuide) || guides[0]?.id;
        //     if (!guideId) {
        //       throw new Error("Chưa có hướng dẫn viên để phân công cho các chuyến khởi hành tự động.");
        //     }
        //     for (const dep of payload.generatedDepartures) {
        //       await tourManagementService.createDeparture(created.id, {
        //         tourGuideId: guideId,
        //         capacity: 20,
        //         startAt: dep.startAt,
        //         endAt: dep.endAt,
        //         status: "OPEN",
        //       });
        //     }
        //     const updatedDeps = await tourManagementService.getDepartures(created.id);
        //     const mapped: DepartureWithMeta[] = updatedDeps.map((d) => ({
        //       ...d,
        //       guideName: guideNameOf(guides, d.tourGuideId),
        //       bookedSeats: 0,
        //       availableSeats: d.capacity || 20,
        //       price: payload.price,
        //     }));
        //     setTourDepartures((prev) => ({ ...prev, [created.id]: mapped }));
        //   } catch (err: any) {
        //     console.error("Lỗi khi tự động tạo departures:", err);
        //     alert(err?.message || "Không thể tự động tạo chuyến khởi hành cho tour mới.");
        //   }
        // }
      }
      setActionNotification({
        type: "success",
        message: `Đã tạo mới và mở bán thành công tour "${payload.title}"!`,
      });
      return created;
    }
  };

  const handleDeleteTour = async (tour: TourCard) => {
    // Tour đã Tạm Dừng: xóa vĩnh viễn (qua modal xác nhận). Tour khác: chỉ chuyển sang Tạm Dừng.
    if (tour.status === "INACTIVE") {
      setPermanentDeleteTarget(tour);
      return;
    }
    if (
      !confirm(
        `Tour "${tour.title}" sẽ được chuyển sang trạng thái Tạm Dừng: không còn hiển thị trong danh sách tour của khách và không thể tạo thêm chuyến khởi hành mới. Các chuyến khởi hành hiện có vẫn được giữ lại và khách vẫn đặt được. Tiếp tục?`
      )
    ) {
      return;
    }
    try {
      await tourManagementService.deleteTour(tour.id);
      setActionNotification({
        type: "success",
        message: `Đã chuyển tour "${tour.title}" sang Tạm Dừng (các chuyến khởi hành hiện có vẫn được giữ lại). Bạn có thể xem lại trong tab Tạm Dừng.`,
      });
      await loadTours();
    } catch (err: any) {
      setActionNotification({ type: "error", message: err.message || "Lỗi khi xóa tour." });
    }
  };

  const permanentDeleteErrorMessage = (err: unknown, tour: TourCard) => {
    if (err instanceof ApiError) {
      if (err.code === "TOUR_HAS_DEPARTURES") {
        return `Không thể xóa tour "${tour.title}" vì đã có chuyến khởi hành.`;
      }
      if (err.code === "TOUR_HAS_REVIEWS") {
        return `Không thể xóa tour "${tour.title}" vì đã có đánh giá.`;
      }
    }
    return (err as Error)?.message || "Lỗi khi xóa vĩnh viễn tour.";
  };

  const handleConfirmPermanentDelete = async () => {
    const target = permanentDeleteTarget;
    if (!target) return;
    setPermanentDeleteLoading(true);
    try {
      await tourManagementService.deleteTourPermanently(target.id);
      setActionNotification({
        type: "success",
        message: `Đã xóa vĩnh viễn tour "${target.title}" thành công!`,
      });
      await loadTours();
    } catch (err) {
      setActionNotification({ type: "error", message: permanentDeleteErrorMessage(err, target) });
    } finally {
      setPermanentDeleteLoading(false);
      setPermanentDeleteTarget(null);
    }
  };

  const formatVND = (num?: number) => {
    if (!num) return "0 đ";
    return num.toLocaleString("vi-VN") + " đ";
  };

  const renderStatusBadge = (status?: string, tour?: TourCard) => {
    if (status === "DRAFT") {
      return (
        <div className="flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
            ● BẢN NHÁP (ẨN)
          </span>
          {tour && (
            <button
              onClick={() => handleQuickChangeStatus(tour, "ACTIVE")}
              className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-2xs flex items-center gap-1 cursor-pointer"
              title="Bấm để kích hoạt Mở Bán (ACTIVE) ngay"
            >
              <PlayCircle size={11} /> Mở Bán
            </button>
          )}
        </div>
      );
    }
    if (status === "INACTIVE") {
      return (
        <div className="flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-600 border border-rose-200 flex items-center gap-1">
            ● TẠM DỪNG
          </span>
          {tour && (
            <button
              onClick={() => handleQuickChangeStatus(tour, "ACTIVE")}
              className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-2xs flex items-center gap-1 cursor-pointer"
              title="Mở bán lại tour"
            >
              <PlayCircle size={11} /> Bật Lại
            </button>
          )}
        </div>
      );
    }
    return (
      <div className="flex items-center gap-1.5">
        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 flex items-center gap-1">
          ● ĐANG MỞ BÁN
        </span>
        {tour && (
          <button
            onClick={() => handleQuickChangeStatus(tour, "DRAFT")}
            className="px-1.5 py-0.5 rounded text-[10px] font-medium text-slate-400 hover:text-amber-700 hover:bg-amber-50 transition cursor-pointer"
            title="Chuyển về bản nháp"
          >
            Chuyển Nháp
          </button>
        )}
      </div>
    );
  };

  // Đếm theo trạng thái
  const totalCount = tours.length;
  const activeCount = tours.filter((t) => t.status === "ACTIVE").length;
  const draftCount = tours.filter((t) => t.status === "DRAFT").length;
  const inactiveCount = tours.filter((t) => t.status === "INACTIVE").length;

  // Lọc
  const filteredTours = tours.filter((t) => {
    if (keyword.trim()) {
      const kw = keyword.toLowerCase();
      const matchTitle = t.title?.toLowerCase().includes(kw);
      const matchCode = t.tourCode?.toLowerCase().includes(kw);
      const matchDest = t.destination?.toLowerCase().includes(kw);
      if (!matchTitle && !matchCode && !matchDest) return false;
    }
    if (selectedCategory !== "ALL" && String(t.category?.id) !== selectedCategory) {
      return false;
    }
    if (statusFilter !== "ALL" && t.status !== statusFilter) {
      return false;
    }
    return true;
  });

  const totalPages = Math.ceil(filteredTours.length / pageSize) || 1;
  const paginatedTours = filteredTours.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      {/* 1. Header & Title Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="admin-page-title-box" style={{ marginBottom: 0 }}>
          <h1 className="admin-page-title">Kho Sản Phẩm & Quản Lý Tour Mở Bán</h1>
          <div className="admin-breadcrumb">
            <Link href="/manager/tours">Trang chủ</Link>
            <span>/</span>
            <span>Quản lý tour</span>
            <span>/</span>
            <span className="current">Quản lý kho tour</span>
          </div>
        </div>
        <button
          onClick={() => {
            setEditingTour(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
        >
          <Plus size={16} /> Thêm Tour Du Lịch Mới
        </button>
      </div>

      {/* FLASH NOTIFICATION */}
      {actionNotification && (
        <div
          className={`rounded-2xl p-4 text-xs font-bold flex items-center justify-between animate-in fade-in ${
            actionNotification.type === "success"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : actionNotification.type === "warning"
              ? "bg-amber-50 border border-amber-200 text-amber-800"
              : "bg-rose-50 border border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {actionNotification.type === "success" ? (
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle size={16} className="text-amber-600 shrink-0" />
            )}
            <span>{actionNotification.message}</span>
          </div>
          <button
            onClick={() => setActionNotification(null)}
            className="text-slate-400 hover:text-slate-600 ml-3 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* LỖI TẢI DANH SÁCH TOUR */}
      {loadError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-bold text-rose-800 flex items-center justify-between gap-3">
          <span>{loadError}</span>
          <button
            onClick={loadTours}
            className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-white hover:bg-rose-700 transition cursor-pointer"
          >
            <RotateCw size={12} /> Thử lại
          </button>
        </div>
      )}

      {/* 2. Filter Bar */}
      <TourFilterBar
        keyword={keyword}
        onKeywordChange={(kw) => {
          setKeyword(kw);
          setCurrentPage(1);
        }}
        selectedCategory={selectedCategory}
        onCategoryChange={(cat) => {
          setSelectedCategory(cat);
          setCurrentPage(1);
        }}
        categories={categories}
        totalFilteredCount={filteredTours.length}
        statusFilter={statusFilter}
        onStatusFilterChange={(st) => {
          setStatusFilter(st);
          setCurrentPage(1);
        }}
        totalCount={totalCount}
        activeCount={activeCount}
        draftCount={draftCount}
        inactiveCount={inactiveCount}
      />

      {/* 3. Danh Sách Tours Accordion */}
      <div className="space-y-3">
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-sm text-slate-400 border border-slate-100">
            <RotateCw size={24} className="animate-spin mx-auto mb-2 text-teal-600" />
            Đang tải dữ liệu tour từ hệ thống...
          </div>
        ) : loadError ? null : filteredTours.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-sm text-slate-400 border border-slate-100">
            Không tìm thấy tour du lịch nào phù hợp với bộ lọc.
          </div>
        ) : (
          paginatedTours.map((tour) => {
            const isExpanded = expandedTourId === tour.id;
            const deps = tourDepartures[tour.id] || [];
            const hasNoDepartures = deps.length === 0;
            const openDepsCount = deps.filter((d) => d.status !== "FULL").length;
            const nearestDep = deps.length > 0 ? formatDateVN(deps[0].startAt) : "";

            return (
              <TourRowItem
                key={tour.id}
                tour={tour}
                isExpanded={isExpanded}
                deps={deps}
                hasNoDepartures={hasNoDepartures}
                nearestDep={nearestDep}
                formatVND={formatVND}
                renderStatusBadge={renderStatusBadge}
                onToggleExpand={toggleExpand}
                onEditTour={(t) => {
                  setEditingTour(t);
                  setIsModalOpen(true);
                }}
                onDeleteTour={handleDeleteTour}
              >
                <TourDeparturesAccordion
                  tour={tour}
                  deps={deps}
                  openDepsCount={openDepsCount}
                  hasNoDepartures={hasNoDepartures}
                  formatVND={formatVND}
                  renderStatusBadge={renderStatusBadge}
                  onQuickChangeStatus={handleQuickChangeStatus}
                  quickStartDate={quickStartDate}
                  quickEndDate={quickEndDate}
                  quickPrice={quickPrice}
                  quickCapacity={quickCapacity}
                  quickGuide={quickGuide}
                  addingDeparture={addingDeparture}
                  guideList={guides}
                  onQuickStartDateChange={(iso) => {
                    setQuickStartDate(iso);
                    setQuickEndDate(calculateEndDate(iso, tour.durationDays || 1));
                  }}
                  onQuickEndDateChange={setQuickEndDate}
                  onQuickPriceChange={setQuickPrice}
                  onQuickCapacityChange={setQuickCapacity}
                  onQuickGuideChange={setQuickGuide}
                  onApplyDateSuggestion={handleApplyDateSuggestion}
                  onAddQuickDeparture={handleAddQuickDeparture}
                  onDeleteDeparture={handleDeleteDeparture}
                  activeFilter={depFilterMap[tour.id] || "UPCOMING"}
                  onSetDepFilter={(f) => setDepFilterMap((prev) => ({ ...prev, [tour.id]: f }))}
                />
              </TourRowItem>
            );
          })
        )}
      </div>

      {/* Phân Trang */}
      {filteredTours.length > 0 && (
        <ManagerPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredTours.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          pageSizeOptions={[5, 10, 20]}
        />
      )}

      {/* 4. MODAL THÊM / SỬA TOUR TOÀN DIỆN */}
      <TourFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTour(null);
          loadTours();
        }}
        onSubmit={handleSaveTour}
        initialData={editingTour}
        categories={categories}
      />

      {/* MODAL XÁC NHẬN XÓA VĨNH VIỄN TOUR */}
      <PermanentDeleteModal
        isOpen={permanentDeleteTarget !== null}
        title="Xác Nhận Xóa Vĩnh Viễn Tour"
        itemLabel="Tour"
        itemName={permanentDeleteTarget?.title ?? ""}
        note="Lưu ý: chỉ có thể xóa vĩnh viễn tour đang tạm dừng, chưa có chuyến khởi hành và đánh giá."
        loading={permanentDeleteLoading}
        onClose={() => setPermanentDeleteTarget(null)}
        onConfirm={handleConfirmPermanentDelete}
      />
    </div>
  );
}
