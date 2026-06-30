import { Types } from "mongoose";
import { Meeting, IMeetingDocument } from "../models/Meeting";
import { User } from "../models/User";
import { MeetingStatus, MeetingType, NotificationType, UserRole } from "../types/enums";
import { AppError } from "../utils/AppError";
import { handleMongooseError } from "../utils/handleMongooseError";
import { createBulkNotifications, createNotification } from "./notification.service";
import {
  sendMeetingCancelledEmail,
  sendMeetingInvitationEmail,
  sendMeetingUpdatedEmail,
} from "./email.service";
import {
  createGoogleCalendarEvent,
  deleteGoogleCalendarEvent,
  resolveCandidateEmails,
  updateGoogleCalendarEvent,
} from "./google.service";
import { logger } from "../utils/logger";

const ALLOWED_STATUSES = [
  MeetingStatus.Scheduled,
  MeetingStatus.Completed,
  MeetingStatus.Cancelled,
];

export interface CreateMeetingInput {
  title: string;
  description?: string;
  meetingType: MeetingType;
  candidates?: string[];
  startTime: string | Date;
  endTime: string | Date;
  meetLink?: string;
  notes?: string;
}

export interface UpdateMeetingInput {
  title?: string;
  description?: string;
  meetingType?: MeetingType;
  candidates?: string[];
  startTime?: string | Date;
  endTime?: string | Date;
  meetLink?: string;
  status?: MeetingStatus;
  notes?: string;
}

export interface MeetingQueryOptions {
  search?: string;
  status?: MeetingStatus;
  meetingType?: MeetingType;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
}

export interface PaginatedMeetings {
  meetings: IMeetingDocument[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const populateOptions = [
  { path: "teacher", select: "name email role" },
  { path: "candidates", select: "name email role" },
];

const parseDate = (value: string | Date, fieldName: string): Date => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new AppError(`Invalid ${fieldName}`, 400);
  }

  return date;
};

const validateMeetingType = (meetingType: MeetingType): void => {
  if (!Object.values(MeetingType).includes(meetingType)) {
    throw new AppError("Invalid meeting type", 400);
  }
};

const validateStatus = (status: MeetingStatus): void => {
  if (!ALLOWED_STATUSES.includes(status)) {
    throw new AppError(
      `Status must be one of: ${ALLOWED_STATUSES.join(", ")}`,
      400
    );
  }
};

const validateTimeRange = (startTime: Date, endTime: Date): void => {
  if (startTime >= endTime) {
    throw new AppError("Start time must be before end time", 400);
  }
};

const validateNotInPast = (startTime: Date): void => {
  if (startTime < new Date()) {
    throw new AppError("Meeting cannot be scheduled in the past", 400);
  }
};

const validateCandidates = async (
  candidateIds?: string[]
): Promise<Types.ObjectId[]> => {
  if (!candidateIds || candidateIds.length === 0) {
    return [];
  }

  const uniqueIds = [...new Set(candidateIds)];

  for (const id of uniqueIds) {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid candidate ID", 400);
    }
  }

  const candidates = await User.find({
    _id: { $in: uniqueIds },
    role: UserRole.Candidate,
    isActive: true,
  });

  if (candidates.length !== uniqueIds.length) {
    throw new AppError(
      "One or more candidates are invalid or do not exist",
      400
    );
  }

  return uniqueIds.map((id) => new Types.ObjectId(id));
};

const findMeetingForTeacher = async (
  meetingId: string,
  teacherId: string
): Promise<IMeetingDocument> => {
  if (!Types.ObjectId.isValid(meetingId)) {
    throw new AppError("Invalid meeting ID", 400);
  }

  const meeting = await Meeting.findOne({
    _id: meetingId,
    teacher: teacherId,
  }).populate(populateOptions);

  if (!meeting) {
    throw new AppError("Meeting not found", 404);
  }

  return meeting;
};

export const createMeeting = async (
  teacherId: string,
  input: CreateMeetingInput
): Promise<IMeetingDocument> => {
  if (!input.title?.trim()) {
    throw new AppError("Title is required", 400);
  }

  if (!input.meetingType) {
    throw new AppError("Meeting type is required", 400);
  }

  validateMeetingType(input.meetingType);

  const startTime = parseDate(input.startTime, "start time");
  const endTime = parseDate(input.endTime, "end time");

  validateTimeRange(startTime, endTime);
  validateNotInPast(startTime);

  const candidates = await validateCandidates(input.candidates);

  try {
    const meeting = await Meeting.create({
      title: input.title.trim(),
      description: input.description?.trim(),
      meetingType: input.meetingType,
      teacher: teacherId,
      candidates,
      startTime,
      endTime,
      meetLink: input.meetLink?.trim(),
      notes: input.notes?.trim(),
      status: MeetingStatus.Scheduled,
    });

    const candidateEmails = await resolveCandidateEmails(candidates);

    try {
      const calendarResult = await createGoogleCalendarEvent(
        teacherId,
        meeting,
        candidateEmails
      );

      if (calendarResult) {
        meeting.googleCalendarEventId = calendarResult.eventId;
        if (calendarResult.meetLink) {
          meeting.meetLink = calendarResult.meetLink;
        }
        await meeting.save();
      }
    } catch (error) {
      logger.error("Failed to create Google Calendar event for meeting", {
        meetingId: meeting._id.toString(),
        error: error instanceof Error ? error.message : "unknown",
      });
    }

    const teacher = await User.findById(teacherId).select("name email");
    const candidateUsers = candidates.length
      ? await User.find({ _id: { $in: candidates } }).select("name email")
      : [];

    await createNotification({
      userId: teacherId,
      title: "Meeting created",
      message: `${meeting.title} has been scheduled successfully.`,
      type: NotificationType.MeetingScheduled,
    });

    await createBulkNotifications(
      candidateUsers.map((candidate) => ({
        userId: candidate._id,
        title: "New meeting invitation",
        message: `You have been invited to "${meeting.title}".`,
        type: NotificationType.MeetingScheduled,
      }))
    );

    await Promise.allSettled(
      candidateUsers.map((candidate) =>
        sendMeetingInvitationEmail({
          recipient: { email: candidate.email, name: candidate.name },
          meetingTitle: meeting.title,
          meetingDateTime: meeting.startTime.toISOString(),
          teacherName: teacher?.name,
          meetLink: meeting.meetLink,
        })
      )
    );

    await meeting.populate(populateOptions);
    return meeting;
  } catch (error) {
    return handleMongooseError(error, "Duplicate meeting entry");
  }
};

export const getMeetings = async (
  teacherId: string,
  options: MeetingQueryOptions
): Promise<PaginatedMeetings> => {
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(100, Math.max(1, options.limit ?? 10));
  const sortOrder = options.sortOrder === "asc" ? 1 : -1;
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    teacher: teacherId,
  };

  if (options.search?.trim()) {
    const searchRegex = { $regex: options.search.trim(), $options: "i" };
    filter.$or = [{ title: searchRegex }, { description: searchRegex }];
  }

  if (options.status) {
    validateStatus(options.status);
    filter.status = options.status;
  }

  if (options.meetingType) {
    validateMeetingType(options.meetingType);
    filter.meetingType = options.meetingType;
  }

  if (options.startDate) {
    const startDate = parseDate(options.startDate, "start date");
    filter.startTime = { ...(filter.startTime as object), $gte: startDate };
  }

  if (options.endDate) {
    const endDate = parseDate(options.endDate, "end date");
    filter.endTime = { ...(filter.endTime as object), $lte: endDate };
  }

  const [meetings, total] = await Promise.all([
    Meeting.find(filter)
      .populate(populateOptions)
      .sort({ startTime: sortOrder })
      .skip(skip)
      .limit(limit),
    Meeting.countDocuments(filter),
  ]);

  return {
    meetings,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 0,
    },
  };
};

export const getMeetingById = async (
  meetingId: string,
  teacherId: string
): Promise<IMeetingDocument> => {
  return findMeetingForTeacher(meetingId, teacherId);
};

export const updateMeeting = async (
  meetingId: string,
  teacherId: string,
  input: UpdateMeetingInput
): Promise<IMeetingDocument> => {
  const meeting = await findMeetingForTeacher(meetingId, teacherId);
  const previousStatus = meeting.status;

  if (input.title !== undefined) {
    if (!input.title.trim()) {
      throw new AppError("Title is required", 400);
    }
    meeting.title = input.title.trim();
  }

  if (input.description !== undefined) {
    meeting.description = input.description.trim();
  }

  if (input.meetingType !== undefined) {
    validateMeetingType(input.meetingType);
    meeting.meetingType = input.meetingType;
  }

  if (input.candidates !== undefined) {
    meeting.candidates = await validateCandidates(input.candidates);
  }

  const startTime = input.startTime
    ? parseDate(input.startTime, "start time")
    : meeting.startTime;
  const endTime = input.endTime
    ? parseDate(input.endTime, "end time")
    : meeting.endTime;

  if (input.startTime || input.endTime) {
    validateTimeRange(startTime, endTime);

    if (input.startTime) {
      validateNotInPast(startTime);
      meeting.startTime = startTime;
    }

    if (input.endTime) {
      meeting.endTime = endTime;
    }
  }

  if (input.meetLink !== undefined) {
    meeting.meetLink = input.meetLink.trim();
  }

  if (input.notes !== undefined) {
    meeting.notes = input.notes.trim();
  }

  if (input.status !== undefined) {
    validateStatus(input.status);
    meeting.status = input.status;
  }

  try {
    await meeting.save();

    const candidateEmails = await resolveCandidateEmails(
      meeting.candidates as Types.ObjectId[]
    );

    const isCancelledNow =
      previousStatus !== MeetingStatus.Cancelled &&
      meeting.status === MeetingStatus.Cancelled;

    try {
      if (isCancelledNow && meeting.googleCalendarEventId) {
        await deleteGoogleCalendarEvent(
          teacherId,
          meeting.googleCalendarEventId
        );
        meeting.googleCalendarEventId = undefined;
        await meeting.save();
      } else if (!isCancelledNow) {
        const calendarResult = await updateGoogleCalendarEvent(
          teacherId,
          meeting,
          candidateEmails
        );

        if (calendarResult) {
          meeting.googleCalendarEventId = calendarResult.eventId;
          if (calendarResult.meetLink) {
            meeting.meetLink = calendarResult.meetLink;
          }
          await meeting.save();
        }
      }
    } catch (error) {
      logger.error("Failed to sync Google Calendar event for meeting", {
        meetingId: meeting._id.toString(),
        error: error instanceof Error ? error.message : "unknown",
      });
    }

    const teacher = await User.findById(teacherId).select("name email");
    const candidateUsers = meeting.candidates.length
      ? await User.find({ _id: { $in: meeting.candidates } }).select("name email")
      : [];

    const notificationType = isCancelledNow
      ? NotificationType.MeetingCancelled
      : NotificationType.MeetingUpdated;

    const notificationTitle = isCancelledNow
      ? "Meeting cancelled"
      : "Meeting updated";

    await createNotification({
      userId: teacherId,
      title: notificationTitle,
      message: `"${meeting.title}" has been ${isCancelledNow ? "cancelled" : "updated"}.`,
      type: notificationType,
    });

    await createBulkNotifications(
      candidateUsers.map((candidate) => ({
        userId: candidate._id,
        title: notificationTitle,
        message: `"${meeting.title}" has been ${isCancelledNow ? "cancelled" : "updated"}.`,
        type: notificationType,
      }))
    );

    await Promise.allSettled(
      candidateUsers.map((candidate) =>
        isCancelledNow
          ? sendMeetingCancelledEmail({
              recipient: { email: candidate.email, name: candidate.name },
              meetingTitle: meeting.title,
              meetingDateTime: meeting.startTime.toISOString(),
              teacherName: teacher?.name,
              meetLink: meeting.meetLink,
            })
          : sendMeetingUpdatedEmail({
              recipient: { email: candidate.email, name: candidate.name },
              meetingTitle: meeting.title,
              meetingDateTime: meeting.startTime.toISOString(),
              teacherName: teacher?.name,
              meetLink: meeting.meetLink,
            })
      )
    );

    await meeting.populate(populateOptions);
    return meeting;
  } catch (error) {
    return handleMongooseError(error, "Duplicate meeting entry");
  }
};

export const deleteMeeting = async (
  meetingId: string,
  teacherId: string
): Promise<void> => {
  const meeting = await Meeting.findOne({
    _id: meetingId,
    teacher: teacherId,
  });

  if (!meeting) {
    throw new AppError("Meeting not found", 404);
  }

  if (meeting.googleCalendarEventId) {
    try {
      await deleteGoogleCalendarEvent(
        teacherId,
        meeting.googleCalendarEventId
      );
    } catch (error) {
      logger.error("Failed to delete Google Calendar event for meeting", {
        meetingId: meeting._id.toString(),
        error: error instanceof Error ? error.message : "unknown",
      });
    }
  }

  await Meeting.findOneAndDelete({
    _id: meetingId,
    teacher: teacherId,
  });
};
