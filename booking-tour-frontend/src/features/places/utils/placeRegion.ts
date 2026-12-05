import type { PlaceRegionCode, PlaceRegionLabel } from "../types/place";

const CODE_TO_LABEL: Record<PlaceRegionCode, PlaceRegionLabel> = {
  NORTH: "MIỀN BẮC",
  CENTRAL: "MIỀN TRUNG",
  SOUTH: "MIỀN NAM",
};

const LABEL_TO_CODE: Record<PlaceRegionLabel, PlaceRegionCode> = {
  "MIỀN BẮC": "NORTH",
  "MIỀN TRUNG": "CENTRAL",
  "MIỀN NAM": "SOUTH",
};

export function regionCodeToLabel(code?: string | null): PlaceRegionLabel | undefined {
  return code ? CODE_TO_LABEL[code as PlaceRegionCode] : undefined;
}

export function regionLabelToCode(label: PlaceRegionLabel): PlaceRegionCode {
  return LABEL_TO_CODE[label];
}
