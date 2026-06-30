"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  FiActivity,
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiPercent,
  FiUsers,
  FiXCircle,
} from "react-icons/fi";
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
  Table,
  Td,
  Th,
} from "../../components";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchMeetings, type Meeting, type MeetingStatus } from "../../store/slices/meetingsSlice";
import {
  fetchDashboardReport,
  fetchMeetingsReport,
} from "../../store/slices/reportsSlice";

const statusToVariant = (status: MeetingStatus) => {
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

const toLocalTime = (value: string) =>
  new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const formatUpcomingDate = (value: string) => {
  const date = new Date(value);
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const time = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  if (isSameDay(date, now)) return `Today, ${time}`;
  if (isSameDay(date, tomorrow)) return `Tomorrow, ${time}`;
  return `${date.toLocaleDateString([], { weekday: "short" })}, ${time}`;
};

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { dashboard, charts, loading: reportsLoading, error: reportsError } = useAppSelector(
    (state) => state.reports
  );
  const { loading: meetingsLoading, error: meetingsError } = useAppSelector(
    (state) => state.meetings
  );

  useEffect(() => {
    void dispatch(fetchDashboardReport());
    void dispatch(fetchMeetingsReport());
    void dispatch(
      fetchMeetings({
        limit: 100,
        page: 1,
        sortOrder: "asc",
      })
    );
  }, [dispatch]);

  const allMeetings = useAppSelector((state) => state.meetings.meetings);

  const todaysMeetingsList = useMemo(() => {
    return allMeetings.filter((meeting) => {
      const start = new Date(meeting.startTime);
      const today = new Date();
      return (
        start.getFullYear() === today.getFullYear() &&
        start.getMonth() === today.getMonth() &&
        start.getDate() === today.getDate()
      );
    });
  }, [allMeetings]);

  const upcomingMeetings = useMemo(() => {
    return allMeetings
      .filter(
        (meeting) =>
          meeting.status === "Scheduled" && new Date(meeting.startTime).getTime() > Date.now()
      )
      .slice(0, 4);
  }, [allMeetings]);

  const stats = useMemo(() => {
    const statusCount = (name: string) =>
      charts.meetingStatus.find((item) => item.name === name)?.value ?? 0;

    return [
      {
        label: "Total Meetings",
        value: dashboard.totalMeetings,
        delta: `${dashboard.totalCandidates} candidates`,
        icon: <FiCalendar />,
        tone: "info",
      },
      {
        label: "Upcoming Meetings",
        value: statusCount("Scheduled"),
        delta: "Scheduled",
        icon: <FiClock />,
        tone: "default",
      },
      {
        label: "Completed Meetings",
        value: statusCount("Completed"),
        delta: "Completed",
        icon: <FiCheckCircle />,
        tone: "success",
      },
      {
        label: "Cancelled Meetings",
        value: statusCount("Cancelled"),
        delta: "Cancelled",
        icon: <FiXCircle />,
        tone: "danger",
      },
      {
        label: "Attendance Percentage",
        value: `${dashboard.attendancePercentage}%`,
        delta: `${dashboard.averageMeetingDuration} min avg`,
        icon: <FiPercent />,
        tone: "warning",
      },
    ];
  }, [dashboard, charts.meetingStatus]);

  const isLoading = reportsLoading || meetingsLoading;
  const hasError = reportsError || meetingsError;

  return (
    <DashboardLayout>
      <PageContainer
        title="Dashboard"
        description="Your meeting pipeline at a glance."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary">Export</Button>
            <Link href="/meetings/create">
              <Button>Create Meeting</Button>
            </Link>
          </div>
        }
      >
        {hasError ? (
          <ErrorState
            title="Failed to load dashboard"
            description={reportsError ?? meetingsError ?? "Unable to load dashboard data"}
            onRetry={() => {
              void dispatch(fetchDashboardReport());
              void dispatch(fetchMeetingsReport());
              void dispatch(
                fetchMeetings({
                  limit: 100,
                  page: 1,
                  sortOrder: "asc",
                })
              );
            }}
          />
        ) : (
          <>
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: i * 0.06 }}
                >
                  <Card className="h-full transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/10">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardDescription>{stat.label}</CardDescription>
                        <span className="rounded-xl bg-(--muted) p-2 text-(--muted-fg)">
                          {stat.icon}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {isLoading ? (
                        <LoadingSkeleton className="h-8 w-20" />
                      ) : (
                        <>
                          <div className="text-2xl font-semibold tracking-tight">
                            {stat.value}
                          </div>
                          <Badge variant={stat.tone as never} className="mt-3">
                            {stat.delta}
                          </Badge>
                        </>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </section>

            <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
              <motion.div
                className="xl:col-span-8"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.2 }}
              >
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-3">
                    <div>
                      <CardTitle>Today&apos;s Meetings</CardTitle>
                      <CardDescription>
                        Track all scheduled sessions for today.
                      </CardDescription>
                    </div>
                    <Link href="/meetings">
                      <Button variant="ghost" size="sm">
                        View all <FiArrowRight />
                      </Button>
                    </Link>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {meetingsLoading ? (
                      <div className="space-y-2">
                        <LoadingSkeleton className="h-11 w-full" />
                        <LoadingSkeleton className="h-11 w-full" />
                      </div>
                    ) : todaysMeetingsList.length === 0 ? (
                      <EmptyState
                        title="No meetings today"
                        description="You have no meetings scheduled for today."
                        icon={<FiCalendar />}
                      />
                    ) : (
                      <Table>
                        <thead>
                          <tr>
                            <Th>ID</Th>
                            <Th>Title</Th>
                            <Th>Candidate</Th>
                            <Th>Time</Th>
                            <Th>Status</Th>
                          </tr>
                        </thead>
                        <tbody>
                          {todaysMeetingsList.map((meeting) => (
                            <tr
                              key={meeting.id}
                              className="hover:bg-slate-900/3 dark:hover:bg-white/5"
                            >
                              <Td className="font-medium">{meeting.id}</Td>
                              <Td>{meeting.title}</Td>
                              <Td>{formatCandidateNames(meeting.candidates)}</Td>
                              <Td>
                                {toLocalTime(meeting.startTime)} - {toLocalTime(meeting.endTime)}
                              </Td>
                              <Td>
                                <Badge variant={statusToVariant(meeting.status)}>
                                  {meeting.status}
                                </Badge>
                              </Td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                className="xl:col-span-4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.26 }}
              >
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle>Upcoming Meetings</CardTitle>
                    <CardDescription>
                      Next sessions in your calendar queue.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {meetingsLoading ? (
                      <div className="space-y-2">
                        <LoadingSkeleton className="h-16 w-full" />
                        <LoadingSkeleton className="h-16 w-full" />
                      </div>
                    ) : upcomingMeetings.length === 0 ? (
                      <EmptyState
                        title="No upcoming meetings"
                        description="Scheduled meetings will appear here."
                        icon={<FiClock />}
                      />
                    ) : (
                      upcomingMeetings.map((item) => (
                        <div
                          key={item.id}
                          className="group rounded-xl border border-(--border) bg-background p-3 transition-colors hover:bg-slate-900/3 dark:hover:bg-white/5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-medium">{item.title}</p>
                              <p className="mt-1 text-xs text-(--muted-fg)">
                                {formatUpcomingDate(item.startTime)}
                              </p>
                            </div>
                            <Badge variant="info">Scheduled</Badge>
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </section>

            <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.32 }}
              >
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-(--muted) p-2 text-(--muted-fg)">
                        <FiCalendar />
                      </span>
                      <div>
                        <CardTitle>Calendar Overview</CardTitle>
                        <CardDescription>
                          Visual planner placeholder for upcoming integration.
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <LoadingSkeleton className="h-5 w-2/5" />
                    <LoadingSkeleton className="h-24 w-full rounded-2xl" />
                    <LoadingSkeleton className="h-24 w-full rounded-2xl" />
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.38 }}
              >
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-(--muted) p-2 text-(--muted-fg)">
                        <FiActivity />
                      </span>
                      <div>
                        <CardTitle>Recent Activity</CardTitle>
                        <CardDescription>
                          Activity feed placeholder for audit insights.
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      "Meeting MT-1012 marked as completed.",
                      "New candidate added to upcoming interview.",
                      "Schedule updated for Friday review panel.",
                    ].map((line) => (
                      <div
                        key={line}
                        className="flex items-start gap-3 rounded-xl border border-(--border) bg-background p-3"
                      >
                        <span className="mt-0.5 text-(--muted-fg)">
                          <FiUsers />
                        </span>
                        <p className="text-sm">{line}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            </section>
          </>
        )}
      </PageContainer>
    </DashboardLayout>
  );
}
