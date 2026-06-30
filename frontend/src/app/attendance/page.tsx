"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FiCalendar, FiClock, FiSearch } from "react-icons/fi";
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
  PageContainer,
  Table,
  Td,
  Th,
} from "../../components";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  AttendanceStatus,
  fetchAttendance,
  fetchAttendanceSummary,
} from "../../store/slices/attendanceSlice";

const statusLabel: Record<AttendanceStatus, string> = {
  Present: "Present",
  Late: "Late",
  LeftEarly: "Left Early",
  Absent: "Absent",
};

const toTime = (value?: string) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const toDate = (value?: string) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString();
};

export default function AttendancePage() {
  const dispatch = useAppDispatch();
  const { records, pagination, summary, loading, error } = useAppSelector(
    (state) => state.attendance
  );

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<AttendanceStatus | "">("");
  const [date, setDate] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  useEffect(() => {
    void dispatch(fetchAttendanceSummary());
  }, [dispatch]);

  useEffect(() => {
    void dispatch(
      fetchAttendance({
        search,
        status,
        date,
        page,
        limit,
        sortOrder,
      })
    );
  }, [dispatch, search, status, date, page, limit, sortOrder]);

  const hasData = records.length > 0;

  const cards = useMemo(
    () => [
      { label: "Present", value: summary.present, tone: "success" as const },
      { label: "Late", value: summary.late, tone: "warning" as const },
      { label: "Absent", value: summary.absent, tone: "danger" as const },
      {
        label: "Average Duration",
        value: `${summary.averageDuration} min`,
        tone: "info" as const,
      },
    ],
    [summary]
  );

  return (
    <DashboardLayout>
      <PageContainer
        title="Attendance"
        description="Track join/leave behavior and attendance performance across meetings."
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-5"
        >
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card, index) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.25 }}
              >
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>{card.label}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-semibold">{card.value}</div>
                    <Badge variant={card.tone} className="mt-3">
                      {card.label}
                    </Badge>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </section>

          <Card>
            <CardHeader>
              <CardTitle>Attendance Filters</CardTitle>
              <CardDescription>Refine records with smart filters.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative lg:col-span-2">
                <Input
                  placeholder="Search candidate or meeting..."
                  value={search}
                  onChange={(e) => {
                    setPage(1);
                    setSearch(e.target.value);
                  }}
                  className="pr-9"
                />
                <FiSearch className="pointer-events-none absolute right-3 top-3 text-(--muted-fg)" />
              </div>

              <select
                className="h-10 w-full rounded-xl border border-(--border) bg-(--card) px-3 text-sm shadow-sm shadow-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring)"
                value={status}
                onChange={(e) => {
                  setPage(1);
                  setStatus(e.target.value as AttendanceStatus | "");
                }}
                aria-label="Filter attendance status"
              >
                <option value="">All Status</option>
                <option value="Present">Present</option>
                <option value="Late">Late</option>
                <option value="LeftEarly">Left Early</option>
                <option value="Absent">Absent</option>
              </select>

              <div className="flex gap-2">
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setPage(1);
                    setDate(e.target.value);
                  }}
                />
                <Button
                  variant="secondary"
                  onClick={() =>
                    setSortOrder((previous) => (previous === "asc" ? "desc" : "asc"))
                  }
                  title="Sort by join date"
                >
                  <FiCalendar />
                  {sortOrder === "asc" ? "Asc" : "Desc"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Attendance Records</CardTitle>
              <CardDescription>
                {pagination.total} total records
              </CardDescription>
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
                  title="Failed to load attendance"
                  description={error}
                  onRetry={() => {
                    void dispatch(
                      fetchAttendance({ search, status, date, page, limit, sortOrder })
                    );
                    void dispatch(fetchAttendanceSummary());
                  }}
                />
              ) : !hasData ? (
                <EmptyState
                  title="No attendance records"
                  description="Try changing your filters or check back after meetings are joined."
                  icon={<FiClock />}
                />
              ) : (
                <>
                  <Table>
                    <thead>
                      <tr>
                        <Th>Candidate</Th>
                        <Th>Meeting</Th>
                        <Th>Join Time</Th>
                        <Th>Leave Time</Th>
                        <Th>Duration</Th>
                        <Th>Attendance Status</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((record) => {
                        const candidateName =
                          typeof record.candidate === "object" && record.candidate
                            ? record.candidate.name
                            : "Unknown Candidate";
                        const meetingTitle =
                          typeof record.meeting === "object" && record.meeting
                            ? record.meeting.title
                            : "Unknown Meeting";

                        const badgeVariant =
                          record.status === "Present"
                            ? "success"
                            : record.status === "Late"
                              ? "warning"
                              : record.status === "LeftEarly"
                                ? "info"
                                : "danger";

                        return (
                          <tr
                            key={record._id}
                            className="transition-colors hover:bg-slate-900/3 dark:hover:bg-white/5"
                          >
                            <Td>{candidateName}</Td>
                            <Td>{meetingTitle}</Td>
                            <Td>
                              {toDate(record.joinTime)} {toTime(record.joinTime)}
                            </Td>
                            <Td>
                              {record.leaveTime
                                ? `${toDate(record.leaveTime)} ${toTime(record.leaveTime)}`
                                : "-"}
                            </Td>
                            <Td>{record.duration} min</Td>
                            <Td>
                              <Badge variant={badgeVariant}>
                                {statusLabel[record.status]}
                              </Badge>
                            </Td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>

                  <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
                    <p className="text-sm text-(--muted-fg)">
                      Page {pagination.page} of {pagination.totalPages}
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={pagination.page <= 1}
                        onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={pagination.page >= pagination.totalPages}
                        onClick={() =>
                          setPage((previous) =>
                            Math.min(pagination.totalPages, previous + 1)
                          )
                        }
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </PageContainer>
    </DashboardLayout>
  );
}

