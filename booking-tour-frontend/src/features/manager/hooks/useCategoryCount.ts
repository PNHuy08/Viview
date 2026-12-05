"use client";

import { tourManagementService } from "@/features/tours/services/tourManagementService";
import { useManagerCount } from "./useManagerCount";

export const CATEGORIES_CHANGED_EVENT = "categories-changed";

/** Call after creating, updating, hiding or deleting a category so the manager sidebar refreshes its count. */
export function notifyCategoriesChanged() {
  window.dispatchEvent(new Event(CATEGORIES_CHANGED_EVENT));
}

const loadCategoryCount = async () => (await tourManagementService.getCategoriesForManager()).length;

/** Total number of tour categories (active + hidden) for the manager sidebar. */
export function useCategoryCount() {
  return useManagerCount(loadCategoryCount, CATEGORIES_CHANGED_EVENT);
}
