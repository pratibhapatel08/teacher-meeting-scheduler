"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FiCalendar, FiChevronDown, FiFilter, FiPlus, FiSearch } from "react-icons/fi";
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
  Input,
  LoadingSkeleton,
  Modal,
  PageContainer,
  Table,
  Td,
  Th,
} from "../../components";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  deleteMeeting,
  fetchMeetings,
  type Meeting,
  type MeetingStatus,
  type MeetingType,
} from "../../store/slices/meetingsSlice";

const pageSize = 4;

const getStatusVariant = (status: MeetingStatus) => {
  if (status === "Completed") return "success";
  if (status === "Cancelled") return "danger";
  if (status === "InProgress") return "warning";
  return "info";
};

const formatCandidateNames = (candidates: Meeting["candidates"]) => {
  const names = candidates
    .map((candidate) => {
      if (typeof candidate === "object" && candidate) {
        return candidate.name;
      }
      return null;
    })
    .filter(Boolean);

  return names.length > 0 ? names.join(", ") : "-";
};

const toLocalDate = (value: string) => {
  const date = new Date(value);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const toLocalTime = (value: string) =>
  new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function MeetingsPage() {
  const dispatch = useAppDispatch();
  const { meetings, pagination, loading, error, saving } = useAppSelector(
    (state) => state.meetings
  );

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<MeetingStatus | "All">("All");
  const [meetingType, setMeetingType] = useState<MeetingType | "All">("All");
  const [date, setDate] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    void dispatch(
      fetchMeetings({
        search: search || undefined,
        status: status === "All" ? "" : status,
        meetingType: meetingType === "All" ? "" : meetingType,
        startDate: date || undefined,
        endDate: date || undefined,
        page,
        limit: pageSize,
        sortOrder,
      })
    );
  }, [dispatch, search, status, meetingType, date, sortOrder, page]);

  const handleDelete = async () => {
    if (!deleteId) return;
    const result = await dispatch(deleteMeeting(deleteId));
    if (deleteMeeting.fulfilled.match(result)) {
      setDeleteId(null);
      void dispatch(
        fetchMeetings({
          search: search || undefined,
          status: status === "All" ? "" : status,
          meetingType: meetingType === "All" ? "" : meetingType,
          startDate: date || undefined,
          endDate: date || undefined,
          page,
          limit: pageSize,
          sortOrder,
        })
      );
    }
  };

  const hasData = meetings.length > 0;

  return (
    <DashboardLayout>
      <PageContainer
        title="Meetings"
        description="Manage and track all teacher meetings with enterprise-grade controls."
        actions={
          <Link href="/meetings/create">
            <Button>
              <FiPlus />
              Create Meeting
            </Button>
          </Link>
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
              <CardTitle>Filters</CardTitle>
              <CardDescription>Refine, sort and discover meetings quickly.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <div className="relative xl:col-span-2">
                <Input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by title, candidate or ID..."
                  className="pr-10"
                />
                <FiSearch className="pointer-events-none absolute right-3 top-3 text-(--muted-fg)" />
              </div>

              <div className="relative">
                <select
                  className="h-10 w-full appearance-none rounded-xl border border-(--border) bg-(--card) px-3 text-sm shadow-sm shadow-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring)"
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value as MeetingStatus | "All");
                    setPage(1);
                  }}
                >
                  <option value="All">All Status</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
                <FiChevronDown className="pointer-events-none absolute right-3 top-3 text-(--muted-fg)" />
              </div>

              <div className="relative">
                <select
                  className="h-10 w-full appearance-none rounded-xl border border-(--border) bg-(--card) px-3 text-sm shadow-sm shadow-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring)"
                  value={meetingType}
                  onChange={(e) => {
                    setMeetingType(e.target.value as MeetingType | "All");
                    setPage(1);
                  }}
                >
                  <option value="All">All Types</option>
                  <option value="Interview">Interview</option>
                  <option value="Review">Review</option>
                  <option value="Orientation">Orientation</option>
                  <option value="Feedback">Feedback</option>
                  <option value="Other">Other</option>
                </select>
                <FiFilter className="pointer-events-none absolute right-3 top-3 text-(--muted-fg)" />
              </div>

              <div className="flex gap-2">
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setPage(1);
                  }}
                />
                <Button
                  variant="secondary"
                  onClick={() => setSortOrder((p) => (p === "asc" ? "desc" : "asc"))}
                  title="Sort by date"
                >
                  <FiCalendar />
                  {sortOrder === "asc" ? "Asc" : "Desc"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Meetings List</CardTitle>
                <CardDescription>
                  Showing {meetings.length} of {pagination.total} meetings
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-2">
                  <LoadingSkeleton className="h-11 w-full" />
                  <LoadingSkeleton className="h-11 w-full" />
                  <LoadingSkeleton className="h-11 w-full" />
                </div>
              ) : error ? (
                <ErrorState
                  title="Failed to load meetings"
                  description={error}
                  onRetry={() =>
                    void dispatch(
                      fetchMeetings({
                        search: search || undefined,
                        status: status === "All" ? "" : status,
                        meetingType: meetingType === "All" ? "" : meetingType,
                        startDate: date || undefined,
                        endDate: date || undefined,
                        page,
                        limit: pageSize,
                        sortOrder,
                      })
                    )
                  }
                />
              ) : !hasData ? (
                <EmptyState
                  title="No meetings found"
                  description="Try adjusting your filters or create a new meeting."
                  icon={<FiCalendar />}
                />
              ) : (
                <Table>
                  <thead>
                    <tr>
                      <Th>ID</Th>
                      <Th>Title</Th>
                      <Th>Type</Th>
                      <Th>Candidate</Th>
                      <Th>Date & Time</Th>
                      <Th>Status</Th>
                      <Th>Actions</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {meetings.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-900/3 dark:hover:bg-white/5">
                        <Td className="font-medium">{m.id}</Td>
                        <Td>{m.title}</Td>
                        <Td>{m.meetingType}</Td>
                        <Td>{formatCandidateNames(m.candidates)}</Td>
                        <Td>
                          <div className="text-sm">{toLocalDate(m.startTime)}</div>
                          <div className="text-xs text-(--muted-fg)">
                            {toLocalTime(m.startTime)} - {toLocalTime(m.endTime)}
                          </div>
                        </Td>
                        <Td>
                          <Badge variant={getStatusVariant(m.status)}>{m.status}</Badge>
                        </Td>
                        <Td>
                          <details className="relative">
                            <summary className="cursor-pointer list-none rounded-lg border border-(--border) px-2 py-1 text-xs hover:bg-slate-900/5 dark:hover:bg-white/10">
                              Action
                            </summary>
                            <div className="absolute right-0 z-20 mt-2 w-32 rounded-xl border border-(--border) bg-(--card) p-1 shadow-lg shadow-black/10">
                              <Link
                                href={`/meetings/${m.id}`}
                                className="block rounded-lg px-2 py-1.5 text-sm hover:bg-slate-900/5 dark:hover:bg-white/10"
                              >
                                View
                              </Link>
                              <Link
                                href={`/meetings/${m.id}/edit`}
                                className="block rounded-lg px-2 py-1.5 text-sm hover:bg-slate-900/5 dark:hover:bg-white/10"
                              >
                                Edit
                              </Link>
                              <button
                                className="block w-full rounded-lg px-2 py-1.5 text-left text-sm text-red-600 hover:bg-red-500/10"
                                onClick={() => setDeleteId(m.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </details>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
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
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </motion.div>
      </PageContainer>

      <Modal
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        title="Delete meeting?"
      >
        <p className="text-sm text-(--muted-fg)">
          This action cannot be undone. The meeting will be permanently removed.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeleteId(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => void handleDelete()} isLoading={saving}>
            Delete
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
