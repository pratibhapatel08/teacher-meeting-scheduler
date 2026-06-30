"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FiDownload, FiFileText, FiSearch } from "react-icons/fi";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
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
import { apiClient } from "../../lib/api/client";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchAttendanceReport,
  fetchDashboardReport,
  fetchMeetingsReport,
  ReportAttendanceStatus,
} from "../../store/slices/reportsSlice";

const PIE_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

const toDateTime = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString();
};

export default function ReportsPage() {
  const dispatch = useAppDispatch();
  const { dashboard, charts, rows, pagination, loading, error } = useAppSelector(
    (state) => state.reports
  );

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ReportAttendanceStatus | "">("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [exporting, setExporting] = useState<"" | "pdf" | "excel">("");

  useEffect(() => {
    void dispatch(fetchDashboardReport());
    void dispatch(fetchMeetingsReport());
  }, [dispatch]);

  useEffect(() => {
    void dispatch(
      fetchAttendanceReport({
        search,
        status,
        startDate,
        endDate,
        page,
        limit,
      })
    );
  }, [dispatch, search, status, startDate, endDate, page, limit]);

  const exportReport = async (type: "pdf" | "excel") => {
    try {
      setExporting(type);
      const response = await apiClient.get(`/reports/export/${type}`, {
        params: {
          search,
          status,
          startDate,
          endDate,
        },
        responseType: "blob",
      });

      const blob = new Blob([response.data]);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `attendance-report.${type === "pdf" ? "pdf" : "xlsx"}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } finally {
      setExporting("");
    }
  };

  const cards = useMemo(
    () => [
      { label: "Total Meetings", value: dashboard.totalMeetings },
      { label: "Total Candidates", value: dashboard.totalCandidates },
      { label: "Attendance %", value: `${dashboard.attendancePercentage}%` },
      { label: "Average Duration", value: `${dashboard.averageMeetingDuration} min` },
    ],
    [dashboard]
  );

  return (
    <DashboardLayout>
      <PageContainer
        title="Reports & Analytics"
        description="Operational insights for meetings, attendance quality, and scheduling trends."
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
                    {loading ? (
                      <LoadingSkeleton className="h-8 w-24" />
                    ) : (
                      <div className="text-2xl font-semibold">{card.value}</div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </section>

          {error ? (
            <ErrorState
              title="Failed to load reports"
              description={error}
              onRetry={() => {
                void dispatch(fetchDashboardReport());
                void dispatch(fetchMeetingsReport());
                void dispatch(
                  fetchAttendanceReport({
                    search,
                    status,
                    startDate,
                    endDate,
                    page,
                    limit,
                  })
                );
              }}
            />
          ) : (
            <>
              <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                <Card className="xl:col-span-2">
                  <CardHeader>
                    <CardTitle>Attendance Trend</CardTitle>
                    <CardDescription>Daily attendance percentage trend</CardDescription>
                  </CardHeader>
                  <CardContent className="h-72">
                    {loading ? (
                      <LoadingSkeleton className="h-full w-full" />
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={charts.attendanceTrend}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                          <XAxis dataKey="date" />
                          <YAxis domain={[0, 100]} />
                          <Tooltip />
                          <Line
                            type="monotone"
                            dataKey="attendance"
                            stroke="#3b82f6"
                            strokeWidth={3}
                            dot={{ r: 3 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Meeting Status</CardTitle>
                    <CardDescription>Distribution by status</CardDescription>
                  </CardHeader>
                  <CardContent className="h-72">
                    {loading ? (
                      <LoadingSkeleton className="h-full w-full" />
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={charts.meetingStatus}
                            dataKey="value"
                            nameKey="name"
                            outerRadius={90}
                            innerRadius={45}
                          >
                            {charts.meetingStatus.map((entry, index) => (
                              <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>
              </section>

              <Card>
                <CardHeader>
                  <CardTitle>Monthly Meetings</CardTitle>
                  <CardDescription>Meeting count trend by month</CardDescription>
                </CardHeader>
                <CardContent className="h-72">
                  {loading ? (
                    <LoadingSkeleton className="h-full w-full" />
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={charts.monthlyMeetings}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="meetings" fill="#6366f1" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Attendance Report Table</CardTitle>
                  <CardDescription>
                    Search, filter and export attendance rows.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-6">
                    <div className="relative lg:col-span-2">
                      <Input
                        placeholder="Search meeting or candidate..."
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
                        setStatus(e.target.value as ReportAttendanceStatus | "");
                      }}
                    >
                      <option value="">All Status</option>
                      <option value="Present">Present</option>
                      <option value="Late">Late</option>
                      <option value="LeftEarly">Left Early</option>
                      <option value="Absent">Absent</option>
                    </select>

                    <Input
                      type="date"
                      value={startDate}
                      onChange={(e) => {
                        setPage(1);
                        setStartDate(e.target.value);
                      }}
                    />
                    <Input
                      type="date"
                      value={endDate}
                      onChange={(e) => {
                        setPage(1);
                        setEndDate(e.target.value);
                      }}
                    />

                    <div className="flex gap-2 lg:col-span-1">
                      <Button
                        variant="secondary"
                        className="w-full"
                        isLoading={exporting === "pdf"}
                        onClick={() => void exportReport("pdf")}
                      >
                        <FiFileText /> PDF
                      </Button>
                      <Button
                        variant="secondary"
                        className="w-full"
                        isLoading={exporting === "excel"}
                        onClick={() => void exportReport("excel")}
                      >
                        <FiDownload /> Excel
                      </Button>
                    </div>
                  </div>

                  {loading ? (
                    <div className="space-y-2">
                      <LoadingSkeleton className="h-11 w-full" />
                      <LoadingSkeleton className="h-11 w-full" />
                      <LoadingSkeleton className="h-11 w-full" />
                    </div>
                  ) : rows.length === 0 ? (
                    <EmptyState
                      title="No report rows found"
                      description="Adjust search or filters to view attendance rows."
                    />
                  ) : (
                    <>
                      <Table>
                        <thead>
                          <tr>
                            <Th>Meeting Name</Th>
                            <Th>Candidate</Th>
                            <Th>Join Time</Th>
                            <Th>Leave Time</Th>
                            <Th>Duration</Th>
                            <Th>Attendance Status</Th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((row) => {
                            const variant =
                              row.status === "Present"
                                ? "success"
                                : row.status === "Late"
                                  ? "warning"
                                  : row.status === "LeftEarly"
                                    ? "info"
                                    : "danger";

                            return (
                              <tr
                                key={row.id}
                                className="transition-colors hover:bg-slate-900/3 dark:hover:bg-white/5"
                              >
                                <Td>{row.meetingName}</Td>
                                <Td>
                                  <div className="font-medium">{row.candidateName}</div>
                                  <div className="text-xs text-(--muted-fg)">
                                    {row.candidateEmail}
                                  </div>
                                </Td>
                                <Td>{toDateTime(row.joinTime)}</Td>
                                <Td>{toDateTime(row.leaveTime)}</Td>
                                <Td>{row.duration} min</Td>
                                <Td>
                                  <Badge variant={variant}>
                                    {row.status === "LeftEarly" ? "Left Early" : row.status}
                                  </Badge>
                                </Td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </Table>

                      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                        <p className="text-sm text-(--muted-fg)">
                          Page {pagination.page} of {pagination.totalPages}
                        </p>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={pagination.page <= 1}
                            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                          >
                            Previous
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={pagination.page >= pagination.totalPages}
                            onClick={() =>
                              setPage((prev) =>
                                Math.min(pagination.totalPages, prev + 1)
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
            </>
          )}
        </motion.div>
      </PageContainer>
    </DashboardLayout>
  );
}

