"use client";

import { useCallback, useEffect, useState } from "react";
import { Bell, CheckCheck, Circle, Trash2 } from "lucide-react";
import { getErrorMessage } from "@/lib/utils/error";
import { notificationService } from "../services/notificationService";
import type { NotificationItem } from "../types/notification";

function isUnread(item: NotificationItem) {
  return !(item.isRead ?? item.read ?? false);
}

function formatTime(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("vi-VN");
}

export default function NotificationCenter() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [list, countValue] = await Promise.all([notificationService.list(), notificationService.unreadCount()]);
      setItems(list);
      if (typeof countValue === "number") setUnread(countValue);
      else setUnread(Number(countValue.unreadCount ?? countValue.count ?? list.filter(isUnread).length));
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Không thể tải thông báo"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function markRead(item: NotificationItem) {
    if (!isUnread(item)) return;
    try {
      await notificationService.markRead(item.id);
      setItems((current) => current.map((value) => value.id === item.id ? { ...value, isRead: true, read: true } : value));
      setUnread((value) => Math.max(0, value - 1));
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Không thể đánh dấu đã đọc"));
    }
  }

  async function remove(id: number) {
    const target = items.find((item) => item.id === id);
    try {
      await notificationService.remove(id);
      setItems((current) => current.filter((item) => item.id !== id));
      if (target && isUnread(target)) setUnread((value) => Math.max(0, value - 1));
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Không thể xóa thông báo"));
    }
  }

  async function readAll() {
    try {
      await notificationService.readAll();
      setItems((current) => current.map((item) => ({ ...item, isRead: true, read: true })));
      setUnread(0);
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Không thể đánh dấu tất cả đã đọc"));
    }
  }

  if (loading) return <div className="skeleton">Đang tải thông báo...</div>;

  return (
    <section className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal-50 text-teal-700"><Bell size={21}/></span><h1 className="m-0 text-3xl font-black text-slate-900">Thông báo</h1></div><p className="mt-2 text-sm text-slate-500">{unread} thông báo chưa đọc.</p></div>
        <button type="button" className="btn btn-outline" onClick={readAll} disabled={!unread}><CheckCheck size={16}/> Đánh dấu tất cả đã đọc</button>
      </div>
      {error && <div className="error mb-5">{error}</div>}
      {items.length ? (
        <div className="grid gap-3">
          {items.map((item) => (
            <article key={item.id} className={`rounded-2xl border p-5 shadow-sm transition ${isUnread(item) ? "border-teal-200 bg-teal-50/40" : "border-slate-200 bg-white"}`}>
              <div className="flex gap-4">
                <button type="button" aria-label="Đánh dấu đã đọc" className="mt-1 shrink-0 text-teal-600" onClick={() => markRead(item)}>{isUnread(item) ? <Circle size={14} fill="currentColor"/> : <CheckCheck size={16}/>}</button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2"><strong className="text-slate-900">{item.title ?? item.type ?? "Thông báo BookingTour"}</strong><span className="text-xs text-slate-400">{formatTime(item.createdAt)}</span></div>
                  <p className="mb-0 mt-2 text-sm leading-6 text-slate-600">{item.message ?? "Bạn có một cập nhật mới từ hệ thống."}</p>
                </div>
                <button type="button" className="h-9 w-9 shrink-0 rounded-xl border border-slate-200 text-slate-400 hover:border-red-200 hover:text-red-600" aria-label="Xóa thông báo" onClick={() => remove(item.id)}><Trash2 className="mx-auto" size={16}/></button>
              </div>
            </article>
          ))}
        </div>
      ) : <div className="empty">Bạn chưa có thông báo nào.</div>}
    </section>
  );
}
