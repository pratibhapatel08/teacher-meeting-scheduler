"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FiBell, FiSearch, FiTrash2 } from "react-icons/fi";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DashboardLayout,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  PageContainer,
} from "../../components";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  deleteNotification,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../store/slices/notificationsSlice";

const formatDateTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString();
};

export default function NotificationsPage() {
  const dispatch = useAppDispatch();
  const { items, unreadCount, loading, error, pagination } = useAppSelector(
    (s) => s.notifications
  );

  const [search, setSearch] = useState("");
  const [isRead, setIsRead] = useState<"" | "true" | "false">("");
  const [page, setPage] = useState(1);
  const limit = 10;

  useEffect(() => {
    void dispatch(fetchNotifications({ page, limit, search, isRead }));
  }, [dispatch, page, limit, search, isRead]);

  return (
    <DashboardLayout>
      <PageContainer
        title="Notifications"
        description="Track important meeting and attendance updates."
        actions={
          <Button variant="secondary" onClick={() => void dispatch(markAllNotificationsRead())}>
            Mark all as read
          </Button>
        }
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-4"
        >
          <Card>
            <CardHeader>
              <CardTitle>Filter Notifications</CardTitle>
              <CardDescription>
                Unread: <span className="font-medium">{unreadCount}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="relative sm:col-span-2">
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search notifications..."
                  className="h-10 w-full rounded-xl border border-(--border) bg-(--card) pl-9 pr-3 text-sm shadow-sm shadow-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring)"
                />
                <FiSearch className="pointer-events-none absolute left-3 top-3 text-(--muted-fg)" />
              </div>
              <select
                value={isRead}
                onChange={(e) => {
                  setIsRead(e.target.value as "" | "true" | "false");
                  setPage(1);
                }}
                className="h-10 w-full rounded-xl border border-(--border) bg-(--card) px-3 text-sm shadow-sm shadow-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring)"
              >
                <option value="">All</option>
                <option value="false">Unread</option>
                <option value="true">Read</option>
              </select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notification Center</CardTitle>
              <CardDescription>Latest system events and reminders.</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-2">
                  <LoadingSkeleton className="h-16 w-full" />
                  <LoadingSkeleton className="h-16 w-full" />
                  <LoadingSkeleton className="h-16 w-full" />
                </div>
              ) : error ? (
                <ErrorState
                  title="Could not load notifications"
                  description={error}
                  onRetry={() => void dispatch(fetchNotifications({ page, limit, search, isRead }))}
                />
              ) : items.length === 0 ? (
                <EmptyState
                  title="No notifications yet"
                  description="You're all caught up. New updates will appear here."
                  icon={<FiBell />}
                />
              ) : (
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item._id}
                      className={`rounded-xl border p-3 ${item.isRead ? "border-(--border) bg-(--card)" : "border-blue-200 bg-blue-50/30 dark:border-blue-900/60 dark:bg-blue-950/20"}`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold">{item.title}</p>
                            <Badge variant={item.isRead ? "default" : "info"}>
                              {item.isRead ? "Read" : "Unread"}
                            </Badge>
                          </div>
                          <p className="mt-1 text-sm text-(--muted-fg)">{item.message}</p>
                          <p className="mt-2 text-xs text-(--muted-fg)">
                            {formatDateTime(item.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {!item.isRead ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => void dispatch(markNotificationRead(item._id))}
                            >
                              Mark Read
                            </Button>
                          ) : null}
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => void dispatch(deleteNotification(item._id))}
                          >
                            <FiTrash2 />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-(--border) bg-(--card) p-4 shadow-sm shadow-black/5 sm:flex-row">
            <p className="text-sm text-(--muted-fg)">
              Page {pagination.page} of {pagination.totalPages}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </motion.div>
      </PageContainer>
    </DashboardLayout>
  );
}

