import { serverGet } from "@/lib/api/server";
import type { Category } from "../types/tour";

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === "object" ? (value as UnknownRecord) : {};
}

function asOptionalString(value: unknown) {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function asNumber(value: unknown, fallback = 0) {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : fallback;
}

function normalizeCategory(raw: unknown): Category {
  const record = asRecord(raw);
  return {
    id: asNumber(record.id),
    name: asOptionalString(record.name) ?? "Other",
  };
}

export async function getCategories(): Promise<Category[]> {
  const data = await serverGet<unknown[]>("/api/categories");
  return (Array.isArray(data) ? data : []).map(normalizeCategory);
}
