import { apiClient, publicApiClient } from "@/lib/api/client";
import type { PageResponse } from "@/types/api";
import { derivePlaceFields } from "../utils/tourPlace";
import type {
  Category,
  Season,
  CreateTourPayload,
  UpdateTourPayload,
  TourManagementItem,
  TourCard,
  Departure,
  TourSearchParams,
  CreateCategoryPayload,
  UpdateCategoryPayload,
  CreateDeparturePayload,
  TourGuide,
  TourImageItem,
  TourStatusValue,
} from "../types/tour";

/** The manager list returns the raw place; destination and region are derived from it. */
function withPlaceFields(tour: TourCard): TourCard {
  return { ...tour, ...derivePlaceFields(tour.place) };
}

export const tourManagementService = {
  /**
   * Lấy toàn bộ danh sách tour cho Manager (Bao gồm DRAFT, ACTIVE, INACTIVE)
   */
  async getTours(params: TourSearchParams & { status?: string } = {}): Promise<TourCard[]> {
    const query = new URLSearchParams();
    if (params.keyword) query.set("keyword", params.keyword);
    if (params.categoryId) query.set("categoryId", String(params.categoryId));
    if (params.seasonId) query.set("seasonId", String(params.seasonId));
    if (params.minPrice) query.set("minPrice", String(params.minPrice));
    if (params.maxPrice) query.set("maxPrice", String(params.maxPrice));
    if (params.status) query.set("status", params.status);
    if (params.page !== undefined) query.set("page", String(params.page));
    if (params.size !== undefined) query.set("size", String(params.size));
    else query.set("size", "100");

    // Errors are thrown for the page to show; no fallback to the public (ACTIVE only) list.
    const path = `/api/tours/manager${query.size ? `?${query.toString()}` : ""}`;
    const response = await apiClient<PageResponse<TourCard> | TourCard[]>(path);
    const list = Array.isArray(response) ? response : response?.content || [];
    return list.map(withPlaceFields);
  },

  /**
   * Lấy danh sách mùa trong năm từ Database (gồm "Quanh Năm / Không giới hạn mùa")
   */
  async getSeasons(): Promise<Season[]> {
    // No fake fallback: the season is required and its id must exist in the database. Errors are thrown.
    const response = await publicApiClient<Season[]>("/api/seasons");
    return Array.isArray(response) ? response : [];
  },

  /**
   * Lấy danh sách danh mục tour (Active)
   */
  async getCategories(): Promise<Category[]> {
    try {
      const response = await publicApiClient<Category[]>("/api/categories");
      if (Array.isArray(response) && response.length > 0) return response;
    } catch {
      // ignore
    }
    return [
      { id: 1, name: "Biển đảo", isActive: true },
      { id: 2, name: "Khám phá", isActive: true },
      { id: 3, name: "Văn hóa", isActive: true },
      { id: 4, name: "Nghỉ dưỡng", isActive: true },
      { id: 5, name: "Ẩm thực", isActive: true },
      { id: 6, name: "Sinh thái", isActive: true },
    ];
  },

  /**
   * Lấy toàn bộ danh sách danh mục tour cho quản trị viên (cả Active và Hidden).
   * Không dùng dữ liệu giả: danh sách rỗng giữ nguyên, lỗi API được ném ra cho trang xử lý.
   */
  async getCategoriesForManager(): Promise<Category[]> {
    const response = await apiClient<Category[]>("/api/categories/manager");
    return Array.isArray(response) ? response : [];
  },

  /**
   * Tạo mới danh mục tour
   */
  async createCategory(payload: CreateCategoryPayload): Promise<Category> {
    return apiClient<Category>("/api/categories", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  /**
   * Cập nhật danh mục tour
   */
  async updateCategory(id: number, payload: UpdateCategoryPayload): Promise<Category> {
    return apiClient<Category>(`/api/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  /**
   * Bật/Tắt trạng thái hiển thị (Ẩn/Hiện) danh mục
   */
  async toggleCategoryStatus(id: number): Promise<Category> {
    return apiClient<Category>(`/api/categories/${id}/toggle-status`, {
      method: "PATCH",
    });
  },

  /**
   * Xóa mềm danh mục tour (backend chuyển is_active = false, danh mục sang "Đang Ẩn")
   */
  async deleteCategory(id: number): Promise<void> {
    return apiClient<void>(`/api/categories/${id}`, {
      method: "DELETE",
    });
  },

  /**
   * Xóa vĩnh viễn danh mục đang ẩn. Backend từ chối (409 CATEGORY_IN_USE) nếu còn tour dùng danh mục này.
   */
  async deleteCategoryPermanently(id: number): Promise<void> {
    return apiClient<void>(`/api/categories/${id}/permanent`, {
      method: "DELETE",
    });
  },

  /**
   * Lấy danh sách các chuyến khởi hành của một tour
   */
  async getDepartures(tourId: number): Promise<Departure[]> {
    try {
      const response = await publicApiClient<Departure[]>(`/api/tours/${tourId}/departures`);
      if (Array.isArray(response)) return response;
    } catch {
      // ignore
    }
    return [];
  },

  /**
   * Danh sách hướng dẫn viên đang hoạt động (yêu cầu quyền TOUR_MANAGER / ADMIN)
   */
  async getTourGuides(): Promise<TourGuide[]> {
    return apiClient<TourGuide[]>("/api/tours/guides");
  },

  /**
   * Tạo chuyến khởi hành mới cho tour
   */
  async createDeparture(tourId: number, payload: CreateDeparturePayload): Promise<Departure> {
    return apiClient<Departure>(`/api/tours/${tourId}/departures`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  /**
   * Cập nhật chuyến khởi hành của tour
   */
  async updateDeparture(
    tourId: number,
    depId: number,
    payload: CreateDeparturePayload
  ): Promise<Departure> {
    return apiClient<Departure>(`/api/tours/${tourId}/departures/${depId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  /**
   * Xóa chuyến khởi hành của tour
   */
  async deleteDeparture(tourId: number, depId: number): Promise<void> {
    return apiClient<void>(`/api/tours/${tourId}/departures/${depId}`, {
      method: "DELETE",
    });
  },

  /**
   * Tạo tour mới (yêu cầu quyền TOUR_MANAGER / ADMIN)
   */
  async createTour(payload: CreateTourPayload): Promise<TourManagementItem> {
    return apiClient<TourManagementItem>("/api/tours", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  /**
   * Cập nhật thông tin tour (yêu cầu quyền TOUR_MANAGER / ADMIN)
   */
  async updateTour(id: number, payload: UpdateTourPayload): Promise<TourManagementItem> {
    return apiClient<TourManagementItem>(`/api/tours/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  /**
   * Chỉ đổi trạng thái tour (DRAFT / ACTIVE / INACTIVE), không đụng tới các trường khác
   */
  async updateTourStatus(id: number, status: TourStatusValue): Promise<TourManagementItem> {
    return apiClient<TourManagementItem>(`/api/tours/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  /**
   * Xóa mềm tour: backend chuyển tour sang INACTIVE (Tạm Dừng), dữ liệu vẫn được giữ lại
   */
  async deleteTour(id: number): Promise<void> {
    return apiClient<void>(`/api/tours/${id}`, {
      method: "DELETE",
    });
  },

  /**
   * Xóa vĩnh viễn tour đang Tạm Dừng. Backend từ chối (409) nếu tour chưa ẩn, đã có chuyến khởi hành
   * (TOUR_HAS_DEPARTURES), đã có đánh giá (TOUR_HAS_REVIEWS) hoặc còn dữ liệu tham chiếu (TOUR_IN_USE).
   */
  async deleteTourPermanently(id: number): Promise<void> {
    return apiClient<void>(`/api/tours/${id}/permanent`, {
      method: "DELETE",
    });
  },

  /**
   * Lấy danh sách toàn bộ ảnh của một tour
   */
  async getTourImages(tourId: number) {
    try {
      const response = await publicApiClient<TourImageItem[]>(`/api/tours/${tourId}/images`);
      return Array.isArray(response) ? response : [];
    } catch {
      return [];
    }
  },

  /**
   * Tải lên danh sách hàng loạt URL hình ảnh cho tour
   */
  async addTourImages(tourId: number, imageUrls: string[], coverImageIndex?: number) {
    return apiClient<TourImageItem[]>(`/api/tours/${tourId}/images`, {
      method: "POST",
      body: JSON.stringify({ imageUrls, coverImageIndex }),
    });
  },

  /**
   * Đặt một hình ảnh làm ảnh bìa đại diện (Hiển thị ở Tour Card)
   */
  async setTourCoverImage(tourId: number, imageId: number) {
    return apiClient<TourImageItem>(`/api/tours/${tourId}/images/${imageId}/cover`, {
      method: "PATCH",
    });
  },

  /**
   * Xóa một hình ảnh khỏi tour
   */
  async deleteTourImage(tourId: number, imageId: number) {
    return apiClient<void>(`/api/tours/${tourId}/images/${imageId}`, {
      method: "DELETE",
    });
  },
};
