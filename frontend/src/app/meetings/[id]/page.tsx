"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FiCalendar, FiClock, FiEdit, FiTrash2, FiUser } from "react-icons/fi";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DashboardLayout,
  ErrorState,
  LoadingSkeleton,
  Modal,
  PageContainer,
} from "../../../components";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import {
  clearSelectedMeeting,
  deleteMeeting,
  fetchMeetingById,
  type Meeting,
  type MeetingStatus,
} from "../../../store/slices/meetingsSlice";

const statusToVariant = (status: MeetingStatus) => {
  if (status === "Completed") return "success";
  if (status === "Cancelled") return "danger";
  if (status === "InProgress") return "warning";
  return "info";
};

const toLocalDate = (value: string) => {
  const date = new Date(value);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const toLocalTime = (value: string) =>
  new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const getTeacher = (meeting: Meeting) => {
  if (typeof meeting.teacher === "object" && meeting.teacher) {
    return { name: meeting.teacher.name, email: meeting.teacher.email };
  }
  return { name: "Unknown", email: "-" };
};

const getCandidates = (meeting: Meeting) =>
  meeting.candidates
    .map((candidate) => {
      if (typeof candidate === "object" && candidate) {
        const id = candidate.id ?? candidate._id ?? "";
        return { id: String(id), name: candidate.name, email: candidate.email };
      }
      return null;
    })
    .filter(Boolean) as Array<{ id: string; name: string; email: string }>;

export default function MeetingDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { selectedMeeting, detailLoading, detailError, saving } = useAppSelector(
    (state) => state.meetings
  );
  const [open, setOpen] = useState(false);

  const meetingId = String(params.id ?? "");

  useEffect(() => {
    if (meetingId) {
      void dispatch(fetchMeetingById(meetingId));
    }
    return () => {
      dispatch(clearSelectedMeeting());
    };
  }, [dispatch, meetingId]);

  const handleDelete = async () => {
    const result = await dispatch(deleteMeeting(meetingId));
    if (deleteMeeting.fulfilled.match(result)) {
      setOpen(false);
      router.push("/meetings");
    }
  };

  const meeting = selectedMeeting;

  return (
    <DashboardLayout>
      <PageContainer
        title="Meeting Details"
        description="Deep view of the meeting context, participants and status."
        actions={
          meeting ? (
            <div className="flex items-center gap-2">
              <Link href={`/meetings/${meeting.id}/edit`}>
                <Button variant="secondary">
                  <FiEdit />
                  Edit
                </Button>
              </Link>
              <Button variant="danger" onClick={() => setOpen(true)}>
                <FiTrash2 />
                Delete
              </Button>
            </div>
          ) : null
        }
      >
        {detailLoading ? (
          <div className="space-y-3">
            <LoadingSkeleton className="h-48 w-full" />
            <LoadingSkeleton className="h-32 w-full" />
          </div>
        ) : detailError ? (
          <ErrorState
            title="Failed to load meeting"
            description={detailError}
            onRetry={() => void dispatch(fetchMeetingById(meetingId))}
          />
        ) : meeting ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 gap-6 xl:grid-cols-3"
          >
            <Card className="xl:col-span-2">
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle>{meeting.title}</CardTitle>
                  <Badge variant={statusToVariant(meeting.status)}>{meeting.status}</Badge>
                </div>
                <CardDescription>{meeting.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-(--border) p-3">
                    <p className="text-xs text-(--muted-fg)">Meeting Type</p>
                    <p className="mt-1 text-sm font-medium">{meeting.meetingType}</p>
                  </div>
                  <div className="rounded-xl border border-(--border) p-3">
                    <p className="text-xs text-(--muted-fg)">Meeting ID</p>
                    <p className="mt-1 text-sm font-medium">{meeting.id}</p>
                  </div>
                  <div className="rounded-xl border border-(--border) p-3">
                    <p className="text-xs text-(--muted-fg)">Date</p>
                    <p className="mt-1 inline-flex items-center gap-2 text-sm font-medium">
                      <FiCalendar />
                      {toLocalDate(meeting.startTime)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-(--border) p-3">
                    <p className="text-xs text-(--muted-fg)">Time</p>
                    <p className="mt-1 inline-flex items-center gap-2 text-sm font-medium">
                      <FiClock />
                      {toLocalTime(meeting.startTime)} - {toLocalTime(meeting.endTime)}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-(--border) p-4">
                  <p className="text-sm font-medium">Notes</p>
                  <p className="mt-2 text-sm text-(--muted-fg)">
                    {meeting.notes || "No notes provided."}
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Teacher Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="rounded-xl border border-(--border) p-3">
                    <p className="inline-flex items-center gap-2 text-sm font-medium">
                      <FiUser />
                      {getTeacher(meeting).name}
                    </p>
                    <p className="mt-1 text-xs text-(--muted-fg)">{getTeacher(meeting).email}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Candidate List</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {getCandidates(meeting).map((candidate) => (
                    <div
                      key={candidate.id}
                      className="rounded-xl border border-(--border) px-3 py-2"
                    >
                      <p className="text-sm font-medium">{candidate.name}</p>
                      <p className="text-xs text-(--muted-fg)">{candidate.email}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </motion.div>
        ) : null}
      </PageContainer>

      <Modal open={open} onClose={() => setOpen(false)} title="Delete this meeting?">
        <p className="text-sm text-(--muted-fg)">
          This action cannot be undone. The meeting will be permanently removed.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => void handleDelete()} isLoading={saving}>
            Confirm Delete
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
