"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Users,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  Compass,
  Plus,
} from "lucide-react";
import { guideManagementService } from "@/features/manager/services/guideManagementService";
import { notifyGuidesChanged } from "@/features/manager/hooks/useGuideCount";
import type {
  ManagerGuide,
  GuideAssignedTour,
  ManagerTourDepartureOption,
} from "./types/guideManager";
import GuideFilterBar from "./components/GuideFilterBar";
import GuideTable from "./components/GuideTable";
import AssignTourModal from "./components/AssignTourModal";
import ReassignGuideModal from "./components/ReassignGuideModal";

export default function ManagerGuidesPage() {
  const [guides, setGuides] = useState<ManagerGuide[]>([]);
  const [departureOptions, setDepartureOptions] = useState<ManagerTourDepartureOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Modals state
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedGuideForAssign, setSelectedGuideForAssign] = useState<ManagerGuide | null>(null);

  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [selectedTourForReassign, setSelectedTourForReassign] = useState<GuideAssignedTour | null>(null);
  const [currentGuideIdForReassign, setCurrentGuideIdForReassign] = useState<number | undefined>(undefined);

  // Toast notifications
  const [toastMessage, setToastMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [guidesData, departuresData] = await Promise.all([
        guideManagementService.getGuidesOverview(),
        guideManagementService.getDepartureOptions(),
      ]);
      setGuides(guidesData);
      setDepartureOptions(departuresData);
      notifyGuidesChanged();
    } catch (err: any) {
      console.error("Error loading guides data:", err);
      showToast("error", "Không thể tải dữ liệu hướng dẫn viên.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle Assign Tour
  const handleOpenAssignModal = (guide: ManagerGuide) => {
    setSelectedGuideForAssign(guide);
    setAssignModalOpen(true);
  };

  const handleAssignTour = async (departureId: number, guideId: number) => {
    await guideManagementService.assignGuide(departureId, guideId);
    showToast("success", "Phân công hướng dẫn viên cho chuyến đi thành công!");
    await loadData();
  };

  // Handle Reassign Tour
  const handleOpenReassignModal = (tour: GuideAssignedTour, guideId: number) => {
    setSelectedTourForReassign(tour);
    setCurrentGuideIdForReassign(guideId);
    setReassignModalOpen(true);
  };

  const handleReassignTour = async (departureId: number, newGuideId: number) => {
    await guideManagementService.assignGuide(departureId, newGuideId);
    showToast("success", "Đổi hướng dẫn viên thành công!");
    await loadData();
  };

  // Filter guides
  const filteredGuides = guides.filter((guide) => {
    if (statusFilter !== "ALL" && guide.currentStatus !== statusFilter) {
      return false;
    }

    if (searchKeyword.trim()) {
      const kw = searchKeyword.toLowerCase();
      const matchName = guide.fullName.toLowerCase().includes(kw);
      const matchEmail = guide.email.toLowerCase().includes(kw);
      const matchPhone = guide.phone ? guide.phone.toLowerCase().includes(kw) : false;
      return matchName || matchEmail || matchPhone;
    }

    return true;
  });

  const availableCount = guides.filter((g) => g.currentStatus === "AVAILABLE").length;
  const onTourCount = guides.filter((g) => g.currentStatus === "ON_TOUR").length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Toast Alert */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl shadow-xl flex items-center gap-3 border text-xs font-semibold animate-in slide-in-from-bottom-5 ${
            toastMessage.type === "success"
              ? "bg-emerald-900 text-white border-emerald-700"
              : "bg-rose-900 text-white border-rose-700"
          }`}
        >
          {toastMessage.type === "success" ? (
            <CheckCircle2 size={18} className="text-emerald-300" />
          ) : (
            <AlertTriangle size={18} className="text-rose-300" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Header & Breadcrumb */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <Link href="/manager/tours" className="hover:text-teal-600 transition-colors">
            Trang chủ
          </Link>
          <span>/</span>
          <Link href="/manager/tours" className="hover:text-teal-600 transition-colors">
            Quản lý tour
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-semibold">Đội ngũ hướng dẫn viên</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Phân Công & Đội Ngũ Hướng Dẫn Viên
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 flex items-center gap-1.5">
              <Users size={15} className="text-teal-600 inline" />
              <strong className="text-slate-800">Danh Sách Hướng Dẫn Viên Trưởng Đoàn</strong> —
              Theo dõi kinh nghiệm, đánh giá sao của khách và gán tour khởi hành trực tiếp.
            </p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <GuideFilterBar
        searchKeyword={searchKeyword}
        onSearchChange={setSearchKeyword}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onRefresh={loadData}
        loading={loading}
        totalGuides={guides.length}
        availableGuides={availableCount}
        onTourGuides={onTourCount}
      />

      {/* Guides Table */}
      <GuideTable
        guides={filteredGuides}
        loading={loading}
        onOpenAssignModal={handleOpenAssignModal}
        onOpenReassignModal={handleOpenReassignModal}
      />

      {/* Assign Modal */}
      <AssignTourModal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        guide={selectedGuideForAssign}
        departureOptions={departureOptions}
        onAssign={handleAssignTour}
      />

      {/* Reassign Modal */}
      <ReassignGuideModal
        isOpen={reassignModalOpen}
        onClose={() => setReassignModalOpen(false)}
        tour={selectedTourForReassign}
        guides={guides}
        currentGuideId={currentGuideIdForReassign}
        onReassign={handleReassignTour}
      />
    </div>
  );
}
