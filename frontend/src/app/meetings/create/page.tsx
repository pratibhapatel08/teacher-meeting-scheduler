"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DashboardLayout,
  Input,
  PageContainer,
} from "../../../components";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import {
  clearSaveError,
  createMeeting,
  fetchCandidateOptions,
  type MeetingType,
} from "../../../store/slices/meetingsSlice";

type FormValues = {
  title: string;
  description: string;
  meetingType: MeetingType;
  candidates: string[];
  date: string;
  startTime: string;
  endTime: string;
  notes: string;
};

const combineDateTime = (date: string, time: string) =>
  new Date(`${date}T${time}:00`).toISOString();

export default function CreateMeetingPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { candidateOptions, saving, saveError } = useAppSelector((state) => state.meetings);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<FormValues>({
    defaultValues: {
      title: "",
      description: "",
      meetingType: "Interview",
      candidates: [],
      date: "",
      startTime: "",
      endTime: "",
      notes: "",
    },
  });

  const startTime = watch("startTime");

  useEffect(() => {
    void dispatch(fetchCandidateOptions());
    return () => {
      dispatch(clearSaveError());
    };
  }, [dispatch]);

  const onSubmit = async (values: FormValues) => {
    const candidates = Array.isArray(values.candidates)
      ? values.candidates
      : values.candidates
        ? [values.candidates as unknown as string]
        : [];

    const result = await dispatch(
      createMeeting({
        title: values.title,
        description: values.description,
        meetingType: values.meetingType,
        candidates,
        startTime: combineDateTime(values.date, values.startTime),
        endTime: combineDateTime(values.date, values.endTime),
        notes: values.notes || undefined,
      })
    );

    if (createMeeting.fulfilled.match(result)) {
      router.push("/meetings");
    }
  };

  return (
    <DashboardLayout>
      <PageContainer
        title="Create Meeting"
        description="Schedule a new meeting with intelligent, clean form UX."
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <Card className="mx-auto max-w-4xl">
            <CardHeader>
              <CardTitle>Meeting Details</CardTitle>
              <CardDescription>
                Fill all required fields to create a meeting.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
                {saveError ? (
                  <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-600">
                    {saveError}
                  </p>
                ) : null}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Input
                      label="Meeting Title"
                      placeholder="e.g. Frontend Architecture Interview"
                      error={errors.title?.message}
                      {...register("title", {
                        required: "Meeting title is required",
                        minLength: { value: 3, message: "Title is too short" },
                      })}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-sm font-medium">Description</label>
                    <textarea
                      rows={4}
                      className="w-full rounded-xl border border-(--border) bg-(--card) px-3 py-2 text-sm shadow-sm shadow-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring)"
                      placeholder="Add an agenda or context..."
                      {...register("description", {
                        required: "Description is required",
                      })}
                    />
                    {errors.description?.message ? (
                      <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
                    ) : null}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Meeting Type</label>
                    <select
                      className="h-10 w-full rounded-xl border border-(--border) bg-(--card) px-3 text-sm shadow-sm shadow-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring)"
                      {...register("meetingType")}
                    >
                      <option value="Interview">Interview</option>
                      <option value="Review">Review</option>
                      <option value="Orientation">Orientation</option>
                      <option value="Feedback">Feedback</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      Candidate Multi Select
                    </label>
                    <select
                      multiple
                      className="min-h-28 w-full rounded-xl border border-(--border) bg-(--card) px-3 py-2 text-sm shadow-sm shadow-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring)"
                      {...register("candidates", {
                        validate: (v) =>
                          (Array.isArray(v) && v.length > 0) ||
                          "Select at least one candidate",
                      })}
                    >
                      {candidateOptions.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    {errors.candidates?.message ? (
                      <p className="mt-1 text-xs text-red-600">{errors.candidates.message}</p>
                    ) : (
                      <p className="mt-1 text-xs text-(--muted-fg)">
                        Hold Ctrl/Cmd to select multiple candidates.
                      </p>
                    )}
                  </div>

                  <Input
                    type="date"
                    label="Date"
                    error={errors.date?.message}
                    {...register("date", { required: "Date is required" })}
                  />
                  <Input
                    type="time"
                    label="Start Time"
                    error={errors.startTime?.message}
                    {...register("startTime", { required: "Start time is required" })}
                  />
                  <Input
                    type="time"
                    label="End Time"
                    error={errors.endTime?.message}
                    {...register("endTime", {
                      required: "End time is required",
                      validate: (value) =>
                        !startTime || value > startTime || "End time must be after start time",
                    })}
                  />

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-sm font-medium">Notes</label>
                    <textarea
                      rows={3}
                      className="w-full rounded-xl border border-(--border) bg-(--card) px-3 py-2 text-sm shadow-sm shadow-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring)"
                      placeholder="Optional notes for internal reference..."
                      {...register("notes")}
                    />
                  </div>
                </div>

                <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
                  <Link href="/meetings">
                    <Button type="button" variant="secondary" className="w-full sm:w-auto">
                      Cancel
                    </Button>
                  </Link>
                  <Button type="submit" className="w-full sm:w-auto" isLoading={saving}>
                    {saving ? "Creating..." : "Create Meeting"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </PageContainer>
    </DashboardLayout>
  );
}
