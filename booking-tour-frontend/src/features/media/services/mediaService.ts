import { apiClient } from "@/lib/api/client";

export interface UploadMediaResponse {
  url: string;
  key: string;
  folder: string;
  subFolder?: string;
  size: number;
  contentType: string;
}

export interface UploadImageOptions {
  folder?: "tours" | "places" | "banners" | "media";
  subFolder?: string | number;
  tourId?: number;
  tourCode?: string;
}

export const mediaService = {
  /**
   * Upload an image file to Cloudflare R2
   * @param file Image file to upload (JPG, PNG, WEBP, GIF)
   * @param folderOrOptions Destination folder or options object with subFolder/tourId/tourCode
   */
  async uploadImage(
    file: File,
    folderOrOptions: "tours" | "places" | "banners" | "media" | UploadImageOptions = "tours",
    subFolder?: string | number
  ): Promise<UploadMediaResponse> {
    const formData = new FormData();
    formData.append("file", file);

    if (typeof folderOrOptions === "object" && folderOrOptions !== null) {
      const { folder = "tours", subFolder: optSub, tourId, tourCode } = folderOrOptions;
      formData.append("folder", folder);
      if (tourId) formData.append("tourId", String(tourId));
      if (tourCode) formData.append("tourCode", String(tourCode));
      if (optSub) formData.append("subFolder", String(optSub));
    } else {
      const folder = folderOrOptions || "tours";
      formData.append("folder", folder);
      if (subFolder) {
        formData.append("subFolder", String(subFolder));
      }
    }

    return apiClient<UploadMediaResponse>("/api/media/upload", {
      method: "POST",
      body: formData,
    });
  },

  /**
   * Upload an image specifically for a Tour with folder: tours/{tourId}/...
   */
  async uploadTourImage(
    file: File,
    tourId?: number
  ): Promise<UploadMediaResponse> {
    const options: UploadImageOptions = { folder: "tours" };
    if (typeof tourId === "number" && tourId > 0) {
      options.tourId = tourId;
    }
    return this.uploadImage(file, options);
  },
};

export const uploadImage = mediaService.uploadImage.bind(mediaService);
export const uploadTourImage = mediaService.uploadTourImage.bind(mediaService);
