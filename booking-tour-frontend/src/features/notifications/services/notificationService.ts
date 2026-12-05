import { apiClient } from "@/lib/api/client";
import type { NotificationItem } from "../types/notification";

type UnknownRecord = Record<string, unknown>;

function normalize(value: unknown): NotificationItem {
  const record = value && typeof value === "object" ? value as UnknownRecord : {};
  const id = Number(record.id);
  return {
    id: Number.isFinite(id) ? id : 0,
    title: typeof record.title === "string" ? record.title : undefined,
    message: typeof record.message === "string" ? record.message : typeof record.content === "string" ? record.content : undefined,
    type: typeof record.type === "string" ? record.type : undefined,
    isRead: typeof record.isRead === "boolean" ? record.isRead : typeof record.read === "boolean" ? record.read : false,
    read: typeof record.read === "boolean" ? record.read : undefined,
    createdAt: typeof record.createdAt === "string" ? record.createdAt : undefined,
  };
}

export const notificationService = {
  list: async () => {
    const data = await apiClient<unknown[]>("/api/notifications");
    return Array.isArray(data) ? data.map(normalize) : [];
  },
  markRead: (id: number) => apiClient<unknown>(`/api/notifications/${id}/read`, { method: "PUT" }),
  remove: (id: number) => apiClient<unknown>(`/api/notifications/${id}/delete`, { method: "DELETE" }),
  readAll: () => apiClient<unknown>("/api/notifications/read-all"),
  unreadCount: () => apiClient<number | { count?: number; unreadCount?: number }>("/api/notifications/unread-count"),
};
