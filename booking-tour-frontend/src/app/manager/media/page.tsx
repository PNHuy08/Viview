"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Cloud, CheckCircle2, X } from "lucide-react";
import ManagerPagination from "@/components/shared/ManagerPagination";
import { uploadImage, uploadTourImage } from "@/features/media/services/mediaService";
import { tourManagementService } from "@/features/tours/services/tourManagementService";
import type { TourCard } from "@/features/tours/types/tour";
import { type MediaItem, INITIAL_MEDIA_ITEMS } from "./types/media";
import MediaStatsCards from "./components/MediaStatsCards";
import MediaFilterBar from "./components/MediaFilterBar";
import MediaCardGrid from "./components/MediaCardGrid";
import MediaFormModal from "./components/MediaFormModal";
import MediaLightboxModal from "./components/MediaLightboxModal";
import MediaDeleteModal from "./components/MediaDeleteModal";

export default function ManagerMediaPage() {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>(INITIAL_MEDIA_ITEMS);
  const [toursList, setToursList] = useState<TourCard[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [tourIdFilter, setTourIdFilter] = useState<string>("ALL");
  const [searchKeyword, setSearchKeyword] = useState<string>("");

  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Modal Thêm / Chỉnh Sửa Ảnh
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [modalTab, setModalTab] = useState<"URL" | "R2_UPLOAD">("R2_UPLOAD");
  const [itemTitle, setItemTitle] = useState("");
  const [itemUrl, setItemUrl] = useState("");
  const [itemCategory, setItemCategory] = useState<"TOUR" | "PLACE" | "BANNER">("TOUR");
  const [selectedTourId, setSelectedTourId] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewFileUrl, setPreviewFileUrl] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);

  // Modal Lightbox xem trước ảnh lớn
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);

  // Modal xác nhận xóa
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);

  // Toast thông báo
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "info"; text: string } | null>(null);

  // Fetch danh sách tour thực tế từ Database
  useEffect(() => {
    async function loadToursAndImages() {
      try {
        const tours = await tourManagementService.getTours({ size: 100 });
        if (Array.isArray(tours) && tours.length > 0) {
          setToursList(tours);

          // Lấy danh sách ảnh thật của các tour từ DB
          const dynamicItems: MediaItem[] = [];
          for (const t of tours) {
            try {
              const tourImgs = await tourManagementService.getTourImages(t.id);
              tourImgs.forEach((img, idx) => {
                dynamicItems.push({
                  id: img.id ? t.id * 1000 + img.id : t.id * 1000 + idx,
                  title: `${t.title} - Ảnh ${idx + 1}${img.isCover ? " (Ảnh bìa)" : ""}`,
                  category: "TOUR",
                  url: img.imageUrl,
                  createdAt: "01/10/2026",
                  fileSize: "1.5 MB",
                  dimensions: "1920x1080",
                  uploadedBy: "Quản Lý Tour",
                  tourId: t.id,
                  tourCode: t.tourCode,
                  tourTitle: t.title,
                  folderPath: `tours/${t.id}/`,
                });
              });
            } catch {
              // ignore
            }
          }

          if (dynamicItems.length > 0) {
            setMediaItems((prev) => {
              const existingUrls = new Set(dynamicItems.map((d) => d.url));
              const remaining = prev.filter((p) => !existingUrls.has(p.url));
              return [...dynamicItems, ...remaining];
            });
          }
        }
      } catch {
        // ignore
      }
    }
    loadToursAndImages();
  }, []);

  const showToast = (text: string, type: "success" | "info" = "success") => {
    setToastMessage({ type, text });
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleCopyLink = async (url: string, title: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast(`Đã sao chép link ảnh "${title}" vào clipboard!`);
    } catch {
      showToast("Không thể sao chép tự động. Vui lòng thử lại.", "info");
    }
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setItemTitle("");
    setItemUrl("");
    setItemCategory("TOUR");
    setSelectedTourId(toursList.length > 0 ? String(toursList[0].id) : "");
    setSelectedFile(null);
    setPreviewFileUrl("");
    setModalTab("R2_UPLOAD");
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (item: MediaItem) => {
    setEditingItem(item);
    setItemTitle(item.title);
    setItemUrl(item.url);
    setItemCategory(item.category);
    setSelectedTourId(item.tourId ? String(item.tourId) : "");
    setSelectedFile(null);
    setPreviewFileUrl("");
    setModalTab("URL");
    setIsFormModalOpen(true);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewFileUrl(url);
      if (!itemTitle) {
        setItemTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
      setIsUploading(true);
      try {
        let res;
        let folderPath = "tours/";
        if (itemCategory === "TOUR") {
          const tId = selectedTourId ? Number(selectedTourId) : toursList[0]?.id;
          if (tId) {
            res = await uploadTourImage(file, tId);
            folderPath = `tours/${tId}/`;
            try {
              const currentImgs = await tourManagementService.getTourImages(tId);
              const allUrls = [...currentImgs.map((i) => i.imageUrl), res.url];
              await tourManagementService.addTourImages(tId, allUrls);
            } catch {
              // ignore
            }
          } else {
            res = await uploadImage(file, "tours");
            folderPath = "tours/";
          }
        } else if (itemCategory === "PLACE") {
          res = await uploadImage(file, "places");
          folderPath = "places/";
        } else if (itemCategory === "BANNER") {
          res = await uploadImage(file, "banners");
          folderPath = "banners/";
        } else {
          res = await uploadImage(file, "tours");
          folderPath = "tours/";
        }

        setItemUrl(res.url);
        showToast(`Đã tải ảnh lên Cloudflare R2 vào thư mục [${folderPath}] thành công!`, "success");
      } catch (err: any) {
        showToast(err.message || "Tải ảnh lên R2 thất bại, dùng bản xem trước cục bộ", "info");
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const finalUrl = itemUrl.trim() || previewFileUrl || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80";

    if (!itemTitle.trim() || !finalUrl) {
      showToast("Vui lòng nhập đầy đủ tiêu đề và hình ảnh!", "info");
      return;
    }

    const today = new Date();
    const dateFormatted = `${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}/${today.getFullYear()}`;
    const tourObj = toursList.find((t) => String(t.id) === selectedTourId);

    if (editingItem) {
      setMediaItems((prev) =>
        prev.map((item) =>
          item.id === editingItem.id
            ? {
                ...item,
                title: itemTitle.trim(),
                category: itemCategory,
                tourId: itemCategory === "TOUR" && tourObj ? tourObj.id : undefined,
                tourCode: itemCategory === "TOUR" && tourObj ? tourObj.tourCode : undefined,
                tourTitle: itemCategory === "TOUR" && tourObj ? tourObj.title : undefined,
                folderPath: itemCategory === "TOUR" && tourObj ? `tours/${tourObj.id}/` : itemCategory === "PLACE" ? "places/" : "banners/",
                url: finalUrl,
                fileSize: selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB` : item.fileSize,
              }
            : item
        )
      );

      showToast(`Đã cập nhật hình ảnh "${itemTitle.trim()}" thành công!`);
    } else {
      const newItem: MediaItem = {
        id: Date.now(),
        title: itemTitle.trim(),
        category: itemCategory,
        tourId: itemCategory === "TOUR" && tourObj ? tourObj.id : undefined,
        tourCode: itemCategory === "TOUR" && tourObj ? tourObj.tourCode : undefined,
        tourTitle: itemCategory === "TOUR" && tourObj ? tourObj.title : undefined,
        folderPath: itemCategory === "TOUR" && tourObj ? `tours/${tourObj.id}/` : itemCategory === "PLACE" ? "places/" : "banners/",
        url: finalUrl,
        createdAt: dateFormatted,
        fileSize: selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB` : "1.8 MB",
        dimensions: "1920x1080",
        uploadedBy: "Quản Lý Tour",
      };

      setMediaItems([newItem, ...mediaItems]);
      showToast("Đã thêm hình ảnh mới vào thư viện thành công!");
    }

    setIsFormModalOpen(false);
    setItemTitle("");
    setItemUrl("");
    setSelectedFile(null);
    setPreviewFileUrl("");
    setEditingItem(null);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    setMediaItems(mediaItems.filter((item) => item.id !== deleteTarget.id));
    if (previewItem?.id === deleteTarget.id) {
      setPreviewItem(null);
    }
    setDeleteTarget(null);
    showToast(`Đã xóa hình ảnh "${deleteTarget.title}" khỏi thư viện.`);
  };

  // Lọc danh sách
  const filteredItems = useMemo(() => {
    return mediaItems.filter((item) => {
      const matchCat = categoryFilter === "ALL" || item.category === categoryFilter;
      const matchTour = tourIdFilter === "ALL" || String(item.tourId) === tourIdFilter;
      const matchKw =
        !searchKeyword.trim() ||
        item.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        (item.tourCode && item.tourCode.toLowerCase().includes(searchKeyword.toLowerCase())) ||
        (item.tourTitle && item.tourTitle.toLowerCase().includes(searchKeyword.toLowerCase()));
      return matchCat && matchTour && matchKw;
    });
  }, [mediaItems, categoryFilter, tourIdFilter, searchKeyword]);

  const totalPages = Math.ceil(filteredItems.length / pageSize) || 1;
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const totalCount = mediaItems.length;
  const tourCount = mediaItems.filter((i) => i.category === "TOUR").length;
  const placeCount = mediaItems.filter((i) => i.category === "PLACE").length;

  return (
    <div className="space-y-6">
      {/* 1. Header & Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="admin-page-title-box" style={{ marginBottom: 0 }}>
          <h1 className="admin-page-title">Quản Lý Thư Viện Hình Ảnh</h1>
          <div className="admin-breadcrumb">
            <Link href="/manager/tours">Trang chủ</Link>
            <span>/</span>
            <Link href="/manager/tours">Quản lý tour</Link>
            <span>/</span>
            <span className="current">Hình ảnh tour</span>
          </div>
        </div>

        {/* Cloudflare R2 Status Badge */}
        <div className="flex items-center gap-2 px-3.5 py-2 bg-slate-100/90 text-slate-700 rounded-xl border border-slate-200 text-xs font-semibold">
          <Cloud size={16} className="text-sky-600" />
          <span>Sẵn sàng Cloudflare R2 Storage</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        </div>
      </div>

      {/* TOAST FLASH NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 fade-in">
          <div className="bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-semibold border border-slate-700">
            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
            <span>{toastMessage.text}</span>
            <button
              onClick={() => setToastMessage(null)}
              className="text-slate-400 hover:text-white ml-2 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* 2. STAT CARDS */}
      <MediaStatsCards
        totalCount={totalCount}
        tourCount={tourCount}
        placeCount={placeCount}
      />

      {/* 3. TOOLBAR & FILTER SECTION */}
      <MediaFilterBar
        searchKeyword={searchKeyword}
        onSearchChange={(kw) => {
          setSearchKeyword(kw);
          setCurrentPage(1);
        }}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={(cat) => {
          setCategoryFilter(cat);
          setCurrentPage(1);
        }}
        tourIdFilter={tourIdFilter}
        onTourIdFilterChange={(tId) => {
          setTourIdFilter(tId);
          setCurrentPage(1);
        }}
        toursList={toursList}
        onOpenAddModal={handleOpenAddModal}
      />

      {/* 4. GALLERY GRID */}
      <MediaCardGrid
        items={paginatedItems}
        onPreview={(item) => setPreviewItem(item)}
        onEdit={(item) => handleOpenEditModal(item)}
        onDelete={(item) => setDeleteTarget(item)}
        onCopyLink={handleCopyLink}
      />

      {/* 5. PHÂN TRANG */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <ManagerPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredItems.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          pageSizeOptions={[8, 12, 24]}
        />
      </div>

      {/* 6. MODAL THÊM / SỬA HÌNH ẢNH */}
      <MediaFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        editingItem={editingItem}
        modalTab={modalTab}
        onTabChange={setModalTab}
        itemTitle={itemTitle}
        onItemTitleChange={setItemTitle}
        itemCategory={itemCategory}
        onItemCategoryChange={setItemCategory}
        selectedTourId={selectedTourId}
        onSelectedTourIdChange={setSelectedTourId}
        toursList={toursList}
        itemUrl={itemUrl}
        onItemUrlChange={setItemUrl}
        selectedFile={selectedFile}
        previewFileUrl={previewFileUrl}
        isUploading={isUploading}
        onFileChange={handleFileChange}
        onSubmit={handleSubmitForm}
      />

      {/* 7. MODAL XEM TRƯỚC ẢNH LỚN (LIGHTBOX PREVIEW) */}
      <MediaLightboxModal
        previewItem={previewItem}
        onClose={() => setPreviewItem(null)}
        onEdit={(item) => handleOpenEditModal(item)}
        onCopyLink={handleCopyLink}
      />

      {/* 8. MODAL XÁC NHẬN XÓA */}
      <MediaDeleteModal
        deleteTarget={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
