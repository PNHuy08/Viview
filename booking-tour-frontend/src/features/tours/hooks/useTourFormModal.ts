"use client";

import { useState, useEffect, useMemo } from "react";
import type { Category, TourCard, CreateTourPayload, UpdateTourPayload, Season } from "../types/tour";
import type { DestinationPlace } from "@/features/places/types/place";
import type { GalleryImageEntry } from "../components/tour-form/TourMediaUploadSection";
import { placeService } from "@/features/places/services/placeService";
import { mediaService } from "@/features/media/services/mediaService";
import { tourManagementService } from "../services/tourManagementService";
import { isYearRoundSeason } from "../utils/season";
import { tourErrorMessage } from "../utils/departureRules";
import {
  PRESET_IMAGES,
  WEEKDAYS,
  getValidDateForSeason,
  formatDateVN,
  calculateEndDateStr,
  getSeasonEndDateStr,
  getDayOfWeekVN,
  generateTourCode,
  isDateInSeason,
} from "../utils/tourDateUtils";

interface UseTourFormModalParams {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTourPayload | UpdateTourPayload) => Promise<any>;
  initialData?: TourCard | null;
  categories: Category[];
}

export function useTourFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  categories,
}: UseTourFormModalParams) {
  const isEdit = Boolean(initialData);

  // Places list from Place Management
  const [places, setPlaces] = useState<DestinationPlace[]>([]);
  const [placesError, setPlacesError] = useState<string | null>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>("");

  // Form states
  const [title, setTitle] = useState("");
  const [seasons, setSeasons] = useState<Season[]>([]);
  // "" = not chosen yet; once the seasons load, a new tour defaults to "Quanh Năm / Không giới hạn mùa".
  const [seasonId, setSeasonId] = useState<number | "">("");
  const [seasonsError, setSeasonsError] = useState<string | null>(null);
  const [durationDays, setDurationDays] = useState(3);
  // The tour's own duration: chosen on create ("" = not chosen yet), read-only when editing.
  const [tourDurationDays, setTourDurationDays] = useState<number | "">("");
  const [startDate, setStartDate] = useState(() => getValidDateForSeason());
  const [endDate, setEndDate] = useState(() => calculateEndDateStr(getValidDateForSeason(), 3));
  const [selectedDays, setSelectedDays] = useState<string[]>(["T6", "T7", "CN"]);
  const [price, setPrice] = useState<number | string>(3200000);

  // Multi-image list
  const [galleryImages, setGalleryImages] = useState<GalleryImageEntry[]>([]);
  const [inputUrl, setInputUrl] = useState("");
  const [batchUploadStatus, setBatchUploadStatus] = useState<string | null>(null);

  const [description, setDescription] = useState("");
  // "" = nothing chosen yet; the manager must pick an active category and place.
  const [categoryId, setCategoryId] = useState<number | "">("");
  const [tourCode, setTourCode] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "ACTIVE" | "INACTIVE">("ACTIVE");

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load places and seasons from Backend
  useEffect(() => {
    if (isOpen) {
      // Active and hidden places: hidden ones are needed to label the tour's current place.
      setPlacesError(null);
      placeService
        .getPlacesForManager()
        .then((res) => setPlaces(res))
        .catch((err: any) => {
          setPlaces([]);
          setPlacesError(err?.message || "Không thể tải danh sách địa điểm.");
        });
      setSeasonsError(null);
      tourManagementService
        .getSeasons()
        .then((res) => {
          setSeasons(res);
          // Default season when none is chosen: "Quanh Năm / Không giới hạn mùa".
          setSeasonId((current) =>
            current !== "" ? current : (res.find(isYearRoundSeason) ?? res[0])?.id ?? ""
          );
          // TODO(next task): the start / end date defaults below belong to the Tour Departure form.
          // if (!initialData && res && res.length > 0) {
          //   const currentSelected = res.find((s) => s.id === Number(seasonId)) || res[0];
          //   if (currentSelected) {
          //     const validStart = getValidDateForSeason(currentSelected);
          //     setStartDate(validStart);
          //     setEndDate(calculateEndDateStr(validStart, durationDays));
          //   }
          // }
        })
        .catch((err: any) => {
          setSeasons([]);
          setSeasonsError(err?.message || "Không tải được danh sách mùa.");
        });
    }
  }, [isOpen]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, onClose]);

  const selectedSeason = useMemo(() => {
    if (seasonId === "") return undefined;
    return seasons.find((s) => s.id === Number(seasonId));
  }, [seasons, seasonId]);

  const isStartInSeason = useMemo(() => {
    if (!selectedSeason) return true;
    return isDateInSeason(startDate, selectedSeason);
  }, [startDate, selectedSeason]);

  const isEndInSeason = useMemo(() => {
    if (!selectedSeason) return true;
    return isDateInSeason(endDate, selectedSeason);
  }, [endDate, selectedSeason]);

  const handleSeasonChange = (newVal: string) => {
    setSeasonId(newVal === "" ? "" : Number(newVal));
    // TODO(next task): resetting the start / end dates on a season change belongs to the Tour Departure form.
    // const foundS = seasons.find((s) => s.id === sId);
    // if (foundS) {
    //   const newStart = getValidDateForSeason(foundS);
    //   setStartDate(newStart);
    //   setEndDate(getSeasonEndDateStr(newStart, foundS));
    // }
  };

  const handleSetWholeSeason = () => {
    if (selectedSeason) {
      const newStart = getValidDateForSeason(selectedSeason);
      setStartDate(newStart);
      setEndDate(getSeasonEndDateStr(newStart, selectedSeason));
    }
  };

  const handleSet1Month = () => {
    if (!startDate) return;
    const [y, m, d] = startDate.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + 30);
    const ey = dt.getFullYear();
    const em = String(dt.getMonth() + 1).padStart(2, "0");
    const ed = String(dt.getDate()).padStart(2, "0");
    setEndDate(`${ey}-${em}-${ed}`);
  };

  const handleSet2Months = () => {
    if (!startDate) return;
    const [y, m, d] = startDate.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + 60);
    const ey = dt.getFullYear();
    const em = String(dt.getMonth() + 1).padStart(2, "0");
    const ed = String(dt.getDate()).padStart(2, "0");
    setEndDate(`${ey}-${em}-${ed}`);
  };

  const handleSetSingleTrip = () => {
    if (!startDate) return;
    setEndDate(calculateEndDateStr(startDate, durationDays));
  };

  // Generate recurring departures from startDate to endDate
  const generatedDepartures = useMemo(() => {
    if (!startDate || !endDate) return [];
    const [sy, sm, sd] = startDate.split("-").map(Number);
    const [ey, em, ed] = endDate.split("-").map(Number);
    if (!sy || !sm || !sd || !ey || !em || !ed) return [];

    const start = new Date(sy, sm - 1, sd);
    const end = new Date(ey, em - 1, ed);
    if (end < start) return [];

    const selectedDayIndices = WEEKDAYS.filter((w) => selectedDays.includes(w.key)).map(
      (w) => w.dayIndex
    );

    const result: Array<{
      startAt: string;
      endAt: string;
      startDateVN: string;
      endDateVN: string;
      dayName: string;
    }> = [];

    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.min(120, Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1);

    for (let i = 0; i < diffDays; i++) {
      const cur = new Date(start);
      cur.setDate(start.getDate() + i);
      if (cur > end) break;

      if (selectedDayIndices.includes(cur.getDay())) {
        const curY = cur.getFullYear();
        const curM = String(cur.getMonth() + 1).padStart(2, "0");
        const curD = String(cur.getDate()).padStart(2, "0");
        const curDateStr = `${curY}-${curM}-${curD}`;

        const curEnd = new Date(cur);
        curEnd.setDate(cur.getDate() + Math.max(0, durationDays - 1));
        const endY = curEnd.getFullYear();
        const endM = String(curEnd.getMonth() + 1).padStart(2, "0");
        const endD = String(curEnd.getDate()).padStart(2, "0");
        const endDateStr = `${endY}-${endM}-${endD}`;

        result.push({
          startAt: `${curDateStr}T07:00:00Z`,
          endAt: `${endDateStr}T18:00:00Z`,
          startDateVN: formatDateVN(curDateStr),
          endDateVN: formatDateVN(endDateStr),
          dayName: getDayOfWeekVN(curDateStr),
        });
      }
    }

    if (result.length === 0) {
      const curEnd = new Date(start);
      curEnd.setDate(start.getDate() + Math.max(0, durationDays - 1));
      const endY = curEnd.getFullYear();
      const endM = String(curEnd.getMonth() + 1).padStart(2, "0");
      const endD = String(curEnd.getDate()).padStart(2, "0");
      const endDateStr = `${endY}-${endM}-${endD}`;
      result.push({
        startAt: `${startDate}T07:00:00Z`,
        endAt: `${endDateStr}T18:00:00Z`,
        startDateVN: formatDateVN(startDate),
        endDateVN: formatDateVN(endDateStr),
        dayName: getDayOfWeekVN(startDate),
      });
    }

    if (selectedSeason) {
      return result.filter((dep) => isDateInSeason(dep.startAt.split("T")[0], selectedSeason));
    }

    return result;
  }, [startDate, endDate, selectedDays, durationDays, selectedSeason]);

  const handleStartDateChange = (newStart: string) => {
    setStartDate(newStart);
    setEndDate(calculateEndDateStr(newStart, durationDays));
  };

  const handleDurationChange = (days: number) => {
    setDurationDays(days);
    setEndDate(calculateEndDateStr(startDate, days));
  };

  const handleToggleDay = (key: string) => {
    setSelectedDays((prev) =>
      prev.includes(key) ? prev.filter((d) => d !== key) : [...prev, key]
    );
  };

  const handleSelectAllDays = () => {
    setSelectedDays(["T2", "T3", "T4", "T5", "T6", "T7", "CN"]);
  };

  const handleSelectWeekend = () => {
    setSelectedDays(["T6", "T7", "CN"]);
  };

  const handleSelectPlaceFromList = (placeIdStr: string) => {
    setSelectedPlaceId(placeIdStr);

    const found = places.find((p) => String(p.id) === placeIdStr);
    if (found) {
      const newLoc = found.province || found.name;

      if (!isEdit) {
        setTourCode(generateTourCode(title, newLoc));
        if (found.imageUrl) {
          setGalleryImages((prev) => {
            if (prev.length === 0) {
              return [{ url: found.imageUrl!, isCover: true }];
            }
            return prev;
          });
        }
        if (found.description && !title) {
          setDescription(`Tour khám phá ${found.name}: ${found.description}`);
        }
      }
    }
  };

  // Initialize or reset form
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || "");
      setDescription(initialData.description || "");
      setPrice(initialData.price || 0);
      const dDays = initialData.durationDays || 3;
      setDurationDays(dDays);
      setTourDurationDays(initialData.durationDays ?? "");
      setCategoryId(initialData.category?.id ?? "");
      const sId = initialData.season?.id ?? "";
      setSeasonId(sId);
      setTourCode(initialData.tourCode || "");
      setStatus((initialData.status as "DRAFT" | "ACTIVE" | "INACTIVE") || "ACTIVE");
      setSelectedPlaceId(initialData.place?.id ? String(initialData.place.id) : "");

      // TODO(next task): loading the real departure dates into the tour form is no longer needed here
      // (departure dates and duration move to the Tour Departure form):
      // // Đồng bộ ngày khởi hành thực tế của Tour đang chỉnh sửa
      // const targetSeason = initialData.season || seasons.find((s) => s.id === Number(sId));
      // if (initialData.id) {
      //   tourManagementService.getDepartures(initialData.id).then((deps) => {
      //     if (deps && deps.length > 0) {
      //       const sorted = [...deps].sort(
      //         (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
      //       );
      //       const firstDate = sorted[0].startAt.split("T")[0];
      //       const lastDate = (sorted[sorted.length - 1].endAt || sorted[sorted.length - 1].startAt).split("T")[0];
      //       setStartDate(firstDate);
      //       setEndDate(lastDate);
      //     } else {
      //       const validStart = getValidDateForSeason(targetSeason);
      //       setStartDate(validStart);
      //       setEndDate(calculateEndDateStr(validStart, dDays));
      //     }
      //   });
      // } else {
      //   const validStart = getValidDateForSeason(targetSeason);
      //   setStartDate(validStart);
      //   setEndDate(calculateEndDateStr(validStart, dDays));
      // }

      if (initialData.id) {
        tourManagementService.getTourImages(initialData.id).then((imgs) => {
          if (imgs && imgs.length > 0) {
            const seen = new Set<string>();
            const uniqueEntries: GalleryImageEntry[] = [];
            for (const img of imgs) {
              const url = (img.imageUrl || "").trim();
              if (url && !seen.has(url)) {
                seen.add(url);
                uniqueEntries.push({
                  id: img.id,
                  url,
                  isCover: Boolean(img.isCover),
                });
              }
            }
            if (uniqueEntries.length > 0 && !uniqueEntries.some((e) => e.isCover)) {
              uniqueEntries[0].isCover = true;
            }
            setGalleryImages(uniqueEntries);
          } else if (initialData.imageUrl) {
            setGalleryImages([{ url: initialData.imageUrl.trim(), isCover: true }]);
          } else {
            setGalleryImages([]);
          }
        });
      } else if (initialData.imageUrl) {
        setGalleryImages([{ url: initialData.imageUrl.trim(), isCover: true }]);
      } else {
        setGalleryImages([]);
      }
    } else {
      const defaultSeason = seasons.find((s) => s.id === 2) || seasons[0];
      const initStart = getValidDateForSeason(defaultSeason);
      setTitle("");
      setSeasonId("");
      setDurationDays(3);
      setTourDurationDays("");
      setStartDate(initStart);
      setEndDate(getSeasonEndDateStr(initStart, defaultSeason));
      setSelectedDays(["T6", "T7", "CN"]);
      setPrice(3200000);
      setGalleryImages([]);
      setDescription("");
      setCategoryId("");
      setTourCode(generateTourCode("", ""));
      setStatus("ACTIVE");
      setSelectedPlaceId("");
    }
  }, [initialData, categories, isOpen]);

  // Multi-image handlers
  const handleBatchFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const fileList = Array.from(files);

    if (isEdit && initialData?.id) {
      // Khi đang chỉnh sửa Tour có sẵn ID: upload thẳng vào folder tours/{tourId}/
      setUploading(true);
      setError(null);
      setBatchUploadStatus(`Đang chuẩn bị tải lên ${fileList.length} ảnh vào thư mục tour [${initialData.id}]...`);
      try {
        const uploadedUrls: string[] = [];
        for (let i = 0; i < fileList.length; i++) {
          setBatchUploadStatus(`Đang tải ảnh ${i + 1}/${fileList.length} lên Cloudflare R2 (tours/${initialData.id}/)...`);
          const res = await mediaService.uploadTourImage(fileList[i], initialData.id);
          if (res && res.url) {
            uploadedUrls.push(res.url);
          }
        }

        setGalleryImages((prev) => {
          const hasCover = prev.some((p) => p.isCover);
          const newEntries: GalleryImageEntry[] = uploadedUrls.map((url, idx) => ({
            url,
            isCover: !hasCover && idx === 0,
          }));
          const combined = [...prev, ...newEntries];
          if (!combined.some((c) => c.isCover) && combined.length > 0) {
            combined[0].isCover = true;
          }
          return combined;
        });

        setBatchUploadStatus(`✓ Đã tải thành công ${uploadedUrls.length} ảnh vào thư mục tour [${initialData.id}]!`);
        setTimeout(() => setBatchUploadStatus(null), 3500);
      } catch (err: any) {
        setError(err.message || "Tải ảnh lên Cloudflare R2 thất bại.");
      } finally {
        setUploading(false);
        e.target.value = "";
      }
    } else {
      // Khi đang TẠO MỚI Tour: Chưa có ID, không tạo folder tạm/rác.
      // Tạo preview cục bộ và đính kèm file, khi bấm Tạo Tour sẽ lấy ID và tải đúng vào tours/{tourId}/
      const hasCover = galleryImages.some((p) => p.isCover);
      const newEntries: GalleryImageEntry[] = fileList.map((file, idx) => ({
        url: URL.createObjectURL(file),
        file: file,
        isCover: !hasCover && idx === 0,
      }));

      setGalleryImages((prev) => {
        const combined = [...prev, ...newEntries];
        if (!combined.some((c) => c.isCover) && combined.length > 0) {
          combined[0].isCover = true;
        }
        return combined;
      });

      setBatchUploadStatus(`✓ Đã chọn ${fileList.length} ảnh. Ảnh sẽ tự động đồng bộ vào thư mục theo ID tour khi bấm Tạo Tour!`);
      setTimeout(() => setBatchUploadStatus(null), 4000);
      e.target.value = "";
    }
  };

  const handleAddUrlImage = (urlToAdd?: string) => {
    const target = (urlToAdd || inputUrl).trim();
    if (!target) return;
    setGalleryImages((prev) => {
      const hasCover = prev.some((p) => p.isCover);
      const combined = [...prev, { url: target, isCover: !hasCover }];
      if (!combined.some((c) => c.isCover) && combined.length > 0) {
        combined[0].isCover = true;
      }
      return combined;
    });
    if (!urlToAdd) setInputUrl("");
  };

  const handleSetCoverImage = (index: number) => {
    setGalleryImages((prev) =>
      prev.map((item, idx) => ({
        ...item,
        isCover: idx === index,
      }))
    );
  };

  const handleRemoveImage = (index: number) => {
    setGalleryImages((prev) => {
      const target = prev[index];
      if (target?.url && target.url.startsWith("blob:")) {
        try {
          URL.revokeObjectURL(target.url);
        } catch {
          // ignore
        }
      }
      const filtered = prev.filter((_, idx) => idx !== index);
      if (filtered.length > 0 && !filtered.some((f) => f.isCover)) {
        filtered[0].isCover = true;
      }
      return filtered;
    });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Departures can be on any date of the year, so there is no "start date in season" check any more.
      // TODO(next task): the old check lived here:
      // if (!isEdit && selectedSeason && !isStartInSeason) { setError(...); return; }

      if (seasonId === "") {
        setError("Vui lòng chọn mùa du lịch cho tour.");
        setLoading(false);
        return;
      }

      if (!isEdit && tourDurationDays === "") {
        setError("Vui lòng chọn số ngày của tour.");
        setLoading(false);
        return;
      }

      if (categoryId === "") {
        setError("Vui lòng chọn danh mục cho tour.");
        setLoading(false);
        return;
      }

      const selectedPlace = places.find((p) => String(p.id) === selectedPlaceId);
      if (!selectedPlace) {
        setError("Vui lòng chọn địa điểm cho tour.");
        setLoading(false);
        return;
      }

      const code = tourCode || generateTourCode(title, selectedPlace.province || selectedPlace.name);
      const numPrice = Number(price) || 0;

      // Tìm cover index & cover url hợp lệ
      const coverIndex = galleryImages.findIndex((g) => g.isCover);
      const validCoverIndex = coverIndex >= 0 ? coverIndex : 0;
      const initialNonBlobUrls = galleryImages
        .filter((g) => g.url && !g.url.startsWith("blob:"))
        .map((g) => g.url);
      const initialCoverUrl = initialNonBlobUrls[validCoverIndex] || initialNonBlobUrls[0] || "";

      const payload: CreateTourPayload | UpdateTourPayload = {
        tourCode: code,
        title: title.trim(),
        description: description.trim(),
        price: numPrice,
        // The duration is sent only when creating; it is locked afterwards (edit never sends it).
        ...(!isEdit ? { durationDays: Number(tourDurationDays) } : {}),
        categoryId: categoryId,
        placeId: selectedPlace.id,
        seasonId: Number(seasonId),
        status: status,
        imageUrl: initialCoverUrl.trim(),
        images: initialNonBlobUrls,
        coverImageIndex: validCoverIndex,
        // generatedDepartures is no longer sent: new tours start without departures (next task moves the
        // generator to the Tour Departure form):
        // ...(!isEdit
        //   ? { generatedDepartures: generatedDepartures.map((d) => ({ startAt: d.startAt, endAt: d.endAt })) }
        //   : {}),
      };

      const result = await onSubmit(payload);
      const targetTourId = isEdit ? initialData?.id : result?.id;

      // Đồng bộ ảnh vào đúng folder tours/{tourId}/
      if (targetTourId) {
        const pendingFiles = galleryImages.filter((g) => g.file);
        const uploadedMap = new Map<number, string>();
        if (pendingFiles.length > 0) {
          setBatchUploadStatus(`Đang tải ảnh vào thư mục tour [${targetTourId}]...`);
          for (let i = 0; i < galleryImages.length; i++) {
            const item = galleryImages[i];
            if (item.file) {
              try {
                const res = await mediaService.uploadTourImage(item.file, targetTourId);
                if (res?.url) {
                  uploadedMap.set(i, res.url);
                }
              } catch (uploadErr) {
                console.error("Lỗi khi tải ảnh lên R2:", uploadErr);
              }
            }
          }
        }

        const finalImageUrls: string[] = galleryImages.map((g, idx) => {
          if (uploadedMap.has(idx)) {
            return uploadedMap.get(idx)!;
          }
          return g.url;
        }).filter((url) => url && !url.startsWith("blob:"));

        if (finalImageUrls.length > 0) {
          const finalCoverIdx = validCoverIndex < finalImageUrls.length ? validCoverIndex : 0;
          await tourManagementService.addTourImages(targetTourId, finalImageUrls, finalCoverIdx);
        }
      }

      onClose();
    } catch (err: any) {
      setError(tourErrorMessage(err, "Đã xảy ra lỗi khi lưu thông tin tour."));
    } finally {
      setLoading(false);
    }
  };

  return {
    isEdit,
    places,
    placesError,
    selectedPlaceId,
    currentPlaceId: initialData?.place?.id ? String(initialData.place.id) : "",
    currentCategoryId: initialData?.category?.id,
    title,
    setTitle,
    seasons,
    seasonId,
    seasonsError,
    durationDays,
    tourDurationDays,
    setTourDurationDays,
    startDate,
    endDate,
    setEndDate,
    selectedDays,
    price,
    setPrice,
    galleryImages,
    inputUrl,
    setInputUrl,
    batchUploadStatus,
    description,
    setDescription,
    categoryId,
    setCategoryId,
    tourCode,
    setTourCode,
    status,
    setStatus,
    loading,
    uploading,
    error,
    selectedSeason,
    isStartInSeason,
    isEndInSeason,
    generatedDepartures,
    handleSeasonChange,
    handleSetWholeSeason,
    handleSet1Month,
    handleSet2Months,
    handleSetSingleTrip,
    handleStartDateChange,
    handleDurationChange,
    handleToggleDay,
    handleSelectAllDays,
    handleSelectWeekend,
    handleSelectPlaceFromList,
    handleBatchFileUpload,
    handleAddUrlImage,
    handleSetCoverImage,
    handleRemoveImage,
    handleFormSubmit,
  };
}
