import { apiClient } from "@/lib/api/client";
import type {
  ManagerGuide,
  GuideAssignedTour,
  ManagerTourDepartureOption,
} from "@/app/manager/guides/types/guideManager";

export const guideManagementService = {
  /**
   * Lấy danh sách toàn bộ hướng dẫn viên kèm danh sách tour được phân công
   */
  async getGuidesOverview(): Promise<ManagerGuide[]> {
    try {
      return await apiClient<ManagerGuide[]>("/api/manager/guides");
    } catch (err) {
      console.error("Failed to load manager guides:", err);
      return [];
    }
  },

  /**
   * Lấy danh sách các lịch khởi hành có thể phân công
   */
  async getDepartureOptions(): Promise<ManagerTourDepartureOption[]> {
    try {
      return await apiClient<ManagerTourDepartureOption[]>("/api/manager/guides/departures-options");
    } catch (err) {
      console.error("Failed to load departure options:", err);
      return [];
    }
  },

  /**
   * Phân công hoặc đổi hướng dẫn viên cho một lịch khởi hành
   */
  async assignGuide(departureId: number, tourGuideId: number): Promise<GuideAssignedTour> {
    return await apiClient<GuideAssignedTour>(`/api/manager/guides/departures/${departureId}/assign`, {
      method: "PUT",
      body: JSON.stringify({ tourGuideId }),
    });
  },
};
