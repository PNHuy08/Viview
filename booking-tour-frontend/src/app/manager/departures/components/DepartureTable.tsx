"use client";

import React from "react";
import {
  RotateCw,
  MapPin,
  UserCheck,
  Edit3,
  Lock,
  Unlock,
  Trash2,
} from "lucide-react";
import { formatDateVN, isDepartureUpcoming } from "@/lib/utils/date";
import type { DepartureRow } from "../types/departureManager";

interface DepartureTableProps {
  loading: boolean;
  rows: DepartureRow[];
  timeFilter: "UPCOMING" | "ALL" | "PAST";
  togglingDepId: number | null;
  onEditRow: (row: DepartureRow) => void;
  onToggleLock: (row: DepartureRow) => void;
  onDeleteRow: (row: DepartureRow) => void;
}

export default function DepartureTable({
  loading,
  rows,
  timeFilter,
  togglingDepId,
  onEditRow,
  onToggleLock,
  onDeleteRow,
}: DepartureTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold uppercase text-slate-500 tracking-wider">
            <th className="px-5 py-3.5">Mã & Tour</th>
            <th className="px-5 py-3.5">Khởi Hành - Kết Thúc</th>
            <th className="px-5 py-3.5">Giá Vé</th>
            <th className="px-5 py-3.5">Sức Chứa / Mở Bán</th>
            <th className="px-5 py-3.5">Hướng Dẫn Viên</th>
            <th className="px-5 py-3.5">Trạng Thái</th>
            <th className="px-5 py-3.5 text-center w-36 min-w-[140px]">Thao Tác</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {loading ? (
            <tr>
              <td colSpan={7} className="py-8 text-center text-slate-400">
                <div className="flex items-center justify-center gap-2">
                  <RotateCw size={16} className="animate-spin text-teal-600" />
                  <span>Đang tải danh sách lịch khởi hành từ máy chủ...</span>
                </div>
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={7} className="py-8 text-center text-slate-400">
                {timeFilter === "UPCOMING"
                  ? "Không có chuyến khởi hành nào sắp tới. Chuyển sang tab Tất Cả hoặc thêm chuyến mới."
                  : "Không tìm thấy chuyến khởi hành nào phù hợp."}
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const { tour, departure, code, price, availableSeats, tourGuideName, pickupNote } = row;
              const isPast = !isDepartureUpcoming(departure.startAt);
              const isOpen = departure.status === "OPEN";
              const isToggling = togglingDepId === departure.id;

              return (
                <tr
                  key={`${tour.id}-${departure.id}`}
                  className={`hover:bg-slate-50/80 transition ${
                    isPast ? "bg-slate-50/60 opacity-75" : ""
                  }`}
                >
                  {/* Cột 1: Mã Đoàn & Tour */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={tour.imageUrl || "https://images.unsplash.com/photo-1528127269322-539801943592"}
                        alt={tour.title}
                        className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0 max-w-[260px]">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded text-[10px] border border-teal-200/60">
                            {code}
                          </span>
                          {isPast && (
                            <span className="font-bold text-slate-500 bg-slate-200/80 px-1.5 py-0.2 rounded text-[9px]">
                              ĐÃ QUA
                            </span>
                          )}
                        </div>
                        <div className="font-bold text-slate-800 text-xs mt-1 truncate" title={tour.title}>
                          {tour.title}
                        </div>
                        {pickupNote && (
                          <div className="text-[10px] text-slate-400 truncate flex items-center gap-1 mt-0.5" title={pickupNote}>
                            <MapPin size={10} className="shrink-0 text-slate-400" />
                            <span className="truncate">{pickupNote}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Cột 2: Lịch Khởi Hành */}
                  <td className="px-5 py-4 whitespace-nowrap">
                    <div className={`font-semibold ${isPast ? "text-slate-600" : "text-slate-800"}`}>
                      {departure.startAt
                        ? formatDateVN(departure.startAt, { includeWeekday: true })
                        : "Khởi hành hàng tuần"}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {tour.durationDays}N{tour.durationDays > 1 ? `${tour.durationDays - 1}Đ` : ""}
                      {departure.endAt && ` • Đến ${formatDateVN(departure.endAt)}`}
                    </div>
                  </td>

                  {/* Cột 3: Giá Vé */}
                  <td className="px-5 py-4 font-bold text-slate-800 whitespace-nowrap">
                    {price ? price.toLocaleString("vi-VN") + " đ" : tour.price ? tour.price.toLocaleString("vi-VN") + " đ" : "Liên hệ"}
                  </td>

                  {/* Cột 4: Sức Chứa & Chỗ Mở Bán */}
                  <td className="px-5 py-4 w-52">
                    <div className="flex justify-between text-[11px] mb-1 font-semibold">
                      <span>Tối đa: {departure.capacity} chỗ</span>
                      <span className={isPast ? "text-slate-400" : isOpen ? "text-teal-600 font-bold" : "text-amber-600"}>
                        {isPast ? "Chốt sổ" : `Còn ${availableSeats} chỗ`}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          isPast ? "bg-slate-400" : isOpen ? "bg-[#0f766e]" : "bg-amber-500"
                        }`}
                        style={{
                          width: `${Math.min(100, Math.max(10, ((departure.capacity - availableSeats) / (departure.capacity || 1)) * 100))}%`,
                        }}
                      />
                    </div>
                  </td>

                  {/* Cột 5: Hướng Dẫn Viên */}
                  <td className="px-5 py-4 whitespace-nowrap">
                    {tourGuideName ? (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium text-[11px]">
                        <UserCheck size={13} className="text-teal-600 shrink-0" />
                        <span>{tourGuideName}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400 text-[11px] italic">Chưa phân công</span>
                    )}
                  </td>

                  {/* Cột 6: Trạng Thái */}
                  <td className="px-5 py-4 whitespace-nowrap">
                    {isPast ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                        ĐÃ KẾT THÚC
                      </span>
                    ) : isOpen ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">
                        CÒN CHỖ (MỞ BÁN)
                      </span>
                    ) : departure.status === "FULL" ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-200">
                        HẾT CHỖ
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200">
                        ĐÃ KHÓA / ĐÓNG
                      </span>
                    )}
                  </td>

                  {/* Cột 7: Thao Tác */}
                  <td className="px-5 py-4 text-center">
                    <div className="inline-flex items-center justify-center gap-1.5">
                      {/* Nút Sửa */}
                      <button
                        type="button"
                        title="Chỉnh sửa thông tin chuyến đi"
                        onClick={() => onEditRow(row)}
                        className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl border border-slate-200 hover:border-blue-300 transition cursor-pointer"
                      >
                        <Edit3 size={14} />
                      </button>

                      {/* Nút Khóa / Mở nhận khách */}
                      <button
                        type="button"
                        title={isOpen ? "Khóa nhận khách (Đóng đoàn)" : "Mở bán nhận khách"}
                        disabled={isToggling}
                        onClick={() => onToggleLock(row)}
                        className={`p-2 rounded-xl border transition cursor-pointer ${
                          isOpen
                            ? "text-slate-500 hover:text-amber-600 hover:bg-amber-50 border-slate-200 hover:border-amber-300"
                            : "text-amber-700 hover:text-emerald-700 bg-amber-50/70 hover:bg-emerald-50 border-amber-200 hover:border-emerald-300"
                        }`}
                      >
                        {isToggling ? (
                          <RotateCw size={14} className="animate-spin text-slate-400" />
                        ) : isOpen ? (
                          <Lock size={14} />
                        ) : (
                          <Unlock size={14} />
                        )}
                      </button>

                      {/* Nút Xóa */}
                      <button
                        type="button"
                        title="Xóa chuyến khởi hành"
                        onClick={() => onDeleteRow(row)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl border border-slate-200 hover:border-rose-300 transition cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
