"use client";

import { guideManagementService } from "../services/guideManagementService";
import { useManagerCount } from "./useManagerCount";

export const GUIDES_CHANGED_EVENT = "guides-changed";

export function notifyGuidesChanged() {
  window.dispatchEvent(new Event(GUIDES_CHANGED_EVENT));
}

const loadGuideCount = async () => {
  const guides = await guideManagementService.getGuidesOverview();
  return guides.length;
};

export function useGuideCount() {
  return useManagerCount(loadGuideCount, GUIDES_CHANGED_EVENT);
}
