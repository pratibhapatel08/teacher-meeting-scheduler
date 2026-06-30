"use client";

import { useParams } from "next/navigation";
import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { FiActivity, FiCalendar, FiClock, FiUserCheck } from "react-icons/fi";
import {
  Badge,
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
  Table,
  Td,
  Th,
} from "../../../components";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import {
  clearCandidateDetail,
  fetchCandidateAttendance,
  fetchCandidateUpcomingMeetings,
} from "../../../store/slices/candidatesSlice";

const toLocalDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const toLocalTime = (value: string) =>
  new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export default function CandidateDetailsPage() {
  const params = useParams();
  const dispatch = useAppDispatch();
  const { attendanceRecords, upcomingMeetings, loading, error } = useAppSelector(
    (state) => state.candidates
  );

  const candidateId = String(params.id ?? "");

  useEffect(() => {
    if (candidateId) {
      void dispatch(fetchCandidateAttendance(candidateId));
      void dispatch(fetchCandidateUpcomingMeetings(candidateId));
    }
    return () => {
      dispatch(clearCandidateDetail());
    };
  }, [dispatch, candidateId]);

  const profile = useMemo(() => {
    const record = attendanceRecords.find(
      (item) => typeof item.candidate === "object" && item.candidate
    );
    if (record && typeof record.candidate === "object" && record.candidate) {
      return {
        name: record.candidate.name,
        email: record.candidate.email,
        role: record.candidate.role ?? "Candidate",
      };
    }
    return null;
  }, [attendanceRecords]);

  const attendanceSummary = useMemo(() => {
    const total = attendanceRecords.length;
    if (total === 0) {
      return { totalMeetings: 0, presentPct: 0, absentPct: 0, latePct: 0 };
    }

    const present = attendanceRecords.filter((r) => r.status === "Present").length;
    const late = attendanceRecords.filter((r) => r.status === "Late").length;
    const absent = attendanceRecords.filter((r) => r.status === "Absent").length;

    return {
      totalMeetings: total,
      presentPct: Math.round((present / total) * 100),
      absentPct: Math.round((absent / total) * 100),
      latePct: Math.round((late / total) * 100),
    };
  }, [attendanceRecords]);

  const meetingHistory = useMemo(
    () =>
      attendanceRecords.map((record) => {
        const meeting =
          typeof record.meeting === "object" && record.meeting ? record.meeting : null;
        return {
          id: meeting?._id ?? record._id,
          title: meeting?.title ?? "Unknown Meeting",
          date: toLocalDate(meeting?.startTime ?? record.joinTime),
          status: meeting?.status ?? "Completed",
          attendance: record.status,
        };
      }),
    [attendanceRecords]
  );

  const recentActivity = useMemo(
    () =>
      attendanceRecords.slice(0, 3).map((record) => {
        const meetingTitle =
          typeof record.meeting === "object" && record.meeting
            ? record.meeting.title
            : "a meeting";
        return `Marked ${record.status} in ${meetingTitle}.`;
      }),
    [attendanceRecords]
  );

  return (
    <DashboardLayout>
      <PageContainer
        title="Candidate Details"
        description="Performance, attendance, and scheduling intelligence in one place."
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-6"
        >
          {loading ? (
            <div className="space-y-3">
              <LoadingSkeleton className="h-36 w-full" />
              <LoadingSkeleton className="h-44 w-full" />
            </div>
          ) : error ? (
            <ErrorState
              title="Failed to load candidate details"
              description={error}
              onRetry={() => {
                void dispatch(fetchCandidateAttendance(candidateId));
                void dispatch(fetchCandidateUpcomingMeetings(candidateId));
              }}
            />
          ) : !profile && attendanceRecords.length === 0 ? (
            <ErrorState
              title="Candidate profile unavailable"
              description="Frontend cannot be connected because backend endpoint is missing: GET /api/candidates/:id. Attendance history is also empty for this candidate."
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <Card className="xl:col-span-1">
                  <CardHeader>
                    <CardTitle>Profile</CardTitle>
                    <CardDescription>Candidate snapshot</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4">
                      <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-(--muted) text-lg font-semibold text-(--muted-fg)">
                        {profile ? getInitials(profile.name) : "?"}
                      </div>
                      <div>
                        <p className="font-semibold">{profile?.name ?? "Unknown Candidate"}</p>
                        <p className="text-sm text-(--muted-fg)">
                          {profile?.role ?? "Candidate"}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 space-y-2 text-sm">
                      <p className="text-(--muted-fg)">{profile?.email ?? "-"}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="xl:col-span-2">
                  <CardHeader>
                    <CardTitle>Attendance Summary</CardTitle>
                    <CardDescription>
                      Meeting outcomes and punctuality metrics.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border border-(--border) p-4">
                      <p className="text-xs text-(--muted-fg)">Total Meetings</p>
                      <p className="mt-1 text-2xl font-semibold">
                        {attendanceSummary.totalMeetings}
                      </p>
                    </div>
                    <div className="rounded-xl border border-(--border) p-4">
                      <p className="text-xs text-(--muted-fg)">Present %</p>
                      <p className="mt-1 text-2xl font-semibold text-emerald-600">
                        {attendanceSummary.presentPct}%
                      </p>
                    </div>
                    <div className="rounded-xl border border-(--border) p-4">
                      <p className="text-xs text-(--muted-fg)">Absent %</p>
                      <p className="mt-1 text-2xl font-semibold text-red-600">
                        {attendanceSummary.absentPct}%
                      </p>
                    </div>
                    <div className="rounded-xl border border-(--border) p-4">
                      <p className="text-xs text-(--muted-fg)">Late %</p>
                      <p className="mt-1 text-2xl font-semibold text-amber-600">
                        {attendanceSummary.latePct}%
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Upcoming Meetings</CardTitle>
                    <CardDescription>Planned candidate sessions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {upcomingMeetings.length === 0 ? (
                      <EmptyState
                        title="No upcoming meetings"
                        description="Schedule new meetings to see them here."
                        icon={<FiCalendar />}
                      />
                    ) : (
                      <div className="space-y-3">
                        {upcomingMeetings.map((m) => (
                          <div
                            key={m.id}
                            className="rounded-xl border border-(--border) p-3"
                          >
                            <p className="text-sm font-medium">{m.title}</p>
                            <p className="mt-1 text-xs text-(--muted-fg)">
                              {m.id} · {toLocalDate(m.startTime)}
                            </p>
                            <p className="mt-1 inline-flex items-center gap-1 text-xs text-(--muted-fg)">
                              <FiClock />
                              {toLocalTime(m.startTime)} - {toLocalTime(m.endTime)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>Latest engagement timeline</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {recentActivity.length === 0 ? (
                      <EmptyState
                        title="No recent activity"
                        description="Attendance activity will appear here after meetings."
                        icon={<FiActivity />}
                      />
                    ) : (
                      recentActivity.map((item) => (
                        <div
                          key={item}
                          className="flex items-start gap-3 rounded-xl border border-(--border) p-3"
                        >
                          <span className="mt-0.5 text-(--muted-fg)">
                            <FiActivity />
                          </span>
                          <p className="text-sm">{item}</p>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Meeting History</CardTitle>
                  <CardDescription>Past sessions and attendance status</CardDescription>
                </CardHeader>
                <CardContent>
                  {meetingHistory.length === 0 ? (
                    <EmptyState
                      title="No meeting history"
                      description="Attendance records for this candidate will appear here."
                      icon={<FiUserCheck />}
                    />
                  ) : (
                    <Table>
                      <thead>
                        <tr>
                          <Th>Meeting ID</Th>
                          <Th>Title</Th>
                          <Th>Date</Th>
                          <Th>Status</Th>
                          <Th>Attendance</Th>
                        </tr>
                      </thead>
                      <tbody>
                        {meetingHistory.map((meeting) => (
                          <tr
                            key={meeting.id}
                            className="transition-colors hover:bg-slate-900/3 dark:hover:bg-white/5"
                          >
                            <Td className="font-medium">{meeting.id}</Td>
                            <Td>{meeting.title}</Td>
                            <Td>{meeting.date}</Td>
                            <Td>
                              <Badge variant="success">{meeting.status}</Badge>
                            </Td>
                            <Td>
                              <Badge
                                variant={
                                  meeting.attendance === "Present"
                                    ? "success"
                                    : meeting.attendance === "Late"
                                      ? "warning"
                                      : "danger"
                                }
                              >
                                <span className="inline-flex items-center gap-1">
                                  <FiUserCheck />
                                  {meeting.attendance}
                                </span>
                              </Badge>
                            </Td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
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
