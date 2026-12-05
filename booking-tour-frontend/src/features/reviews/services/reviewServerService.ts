import { serverGet } from "@/lib/api/server";
import type { PageResponse } from "@/types/api";
import type { Review, ReviewStatus } from "../types/review";

type UnknownRecord = Record<string, unknown>;

function normalize(value: unknown): Review {
  const record = value && typeof value === "object" ? (value as UnknownRecord) : {};
  const user = record.user && typeof record.user === "object" ? (record.user as UnknownRecord) : {};
  const id = Number(record.id);
  const tourId = Number(record.tourId);
  const rating = Number(record.rating);
  return {
    id: Number.isFinite(id) ? id : 0,
    tourId: Number.isFinite(tourId) ? tourId : 0,
    tourTitle: typeof record.tourTitle === "string" ? record.tourTitle : undefined,
    userId: record.userId != null ? Number(record.userId) : undefined,
    bookingId: record.bookingId != null ? Number(record.bookingId) : undefined,
    rating: Number.isFinite(rating) ? rating : 5,
    content: typeof record.content === "string" ? record.content : "",
    status: (typeof record.status === "string" ? (record.status as ReviewStatus) : "APPROVED"),
    createdAt: typeof record.createdAt === "string" ? record.createdAt : undefined,
    userName:
      typeof record.userName === "string"
        ? record.userName
        : typeof user.fullName === "string"
          ? user.fullName
          : undefined,
  };
}

function toList(data: unknown[] | PageResponse<unknown>) {
  return Array.isArray(data) ? data : data.content;
}

export async function getTourReviews(tourId: number): Promise<Review[]> {
  const data = await serverGet<unknown[] | PageResponse<unknown>>(`/api/tours/${tourId}/reviews`);
  return toList(data).map(normalize);
}
