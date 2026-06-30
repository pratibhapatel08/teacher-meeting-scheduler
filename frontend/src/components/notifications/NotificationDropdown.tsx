"use client";

import Link from "next/link";
import { useEffect } from "react";
import { FiBell, FiCheck, FiTrash2 } from "react-icons/fi";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  deleteNotification,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../store/slices/notificationsSlice";

const formatTimeAgo = (value: string) => {
  const date = new Date(value);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
};

export function NotificationDropdown({ open }: { open: boolean }) {
  const dispatch = useAppDispatch();
  const { items, unreadCount, loading } = useAppSelector((s) => s.notifications);

  useEffect(() => {
    void dispatch(fetchNotifications({ page: 1, limit: 8 }));
    const id = window.setInterval(() => {
      void dispatch(fetchNotifications({ page: 1, limit: 8 }));
    }, 30000);
    return () => window.clearInterval(id);
  }, [dispatch]);

  if (!open) return null;

  return (
    <div className="absolute right-0 top-12 z-40 w-[92vw] max-w-md rounded-2xl border border-(--border) bg-(--card) p-3 shadow-xl shadow-black/10">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FiBell className="text-(--muted-fg)" />
          <p className="text-sm font-semibold">Notifications</p>
          {unreadCount > 0 ? <Badge variant="info">{unreadCount}</Badge> : null}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void dispatch(markAllNotificationsRead())}
        >
          Mark all
        </Button>
      </div>

      <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
        {loading ? (
          <p className="rounded-xl border border-(--border) p-3 text-sm text-(--muted-fg)">
            Loading notifications...
          </p>
        ) : items.length === 0 ? (
          <p className="rounded-xl border border-(--border) p-3 text-sm text-(--muted-fg)">
            No notifications yet.
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item._id}
              className={`rounded-xl border p-3 ${item.isRead ? "border-(--border) bg-(--card)" : "border-blue-200 bg-blue-50/30 dark:border-blue-900/60 dark:bg-blue-950/20"}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="mt-1 text-xs text-(--muted-fg)">{item.message}</p>
                  <p className="mt-1 text-[11px] text-(--muted-fg)">
                    {formatTimeAgo(item.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {!item.isRead ? (
                    <button
                      className="rounded-md p-1 text-(--muted-fg) hover:bg-slate-900/5 dark:hover:bg-white/10"
                      onClick={() => void dispatch(markNotificationRead(item._id))}
                      aria-label="Mark as read"
                    >
                      <FiCheck size={14} />
                    </button>
                  ) : null}
                  <button
                    className="rounded-md p-1 text-red-500 hover:bg-red-500/10"
                    onClick={() => void dispatch(deleteNotification(item._id))}
                    aria-label="Delete notification"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-3 border-t border-(--border) pt-2 text-right">
        <Link
          href="/notifications"
          className="text-sm font-medium text-(--primary) hover:opacity-80"
        >
          View all notifications
        </Link>
      </div>
    </div>
  );
}

