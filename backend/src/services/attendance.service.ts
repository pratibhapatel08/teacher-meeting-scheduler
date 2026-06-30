import { FilterQuery, Types } from "mongoose";
import { Attendance, IAttendanceDocument } from "../models/Attendance";
import { Meeting } from "../models/Meeting";
import { User } from "../models/User";
import {
  AttendanceStatus,
  MeetingStatus,
  NotificationType,
  UserRole,
} from "../types/enums";
import { AppError } from "../utils/AppError";
import { createBulkNotifications } from "./notification.service";
import { sendAttendanceSummaryEmail } from "./email.service";

const LATE_GRACE_MINUTES = 10;
const LEFT_EARLY_GRACE_MINUTES = 10;

type ListAttendanceQuery = {
  search?: string;
  status?: AttendanceStatus;
  date?: string;
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
};

const toObjectId = (id: string, fieldName: string): Types.ObjectId => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${fieldName}`, 400);
  }

  return new Types.ObjectId(id);
};

const minutesBetween = (start: Date, end: Date): number => {
  return Math.max(0, Math.round((end.getTime() - start.getTime()) / 60000));
};

const getMeetingForCandidate = async (meetingId: string, candidateId: string) => {
  const meeting = await Meeting.findById(toObjectId(meetingId, "meeting ID"));
  if (!meeting) {
    throw new AppError("Meeting not found", 404);
  }

  if (meeting.status === MeetingStatus.Cancelled) {
    throw new AppError("Cannot mark attendance for cancelled meeting", 400);
  }

  const isCandidateAssigned = meeting.candidates.some(
    (candidate) => candidate.toString() === candidateId
  );
  if (!isCandidateAssigned) {
    throw new AppError("You are not assigned to this meeting", 403);
  }

  return meeting;
};

const getCandidateUser = async (candidateId: string) => {
  const candidate = await User.findById(toObjectId(candidateId, "candidate ID"));
  if (!candidate) {
    throw new AppError("Candidate not found", 404);
  }

  if (candidate.role !== UserRole.Candidate) {
    throw new AppError("User is not a candidate", 400);
  }

  if (!candidate.isActive) {
    throw new AppError("Candidate account is inactive", 403);
  }
};

const computeStatus = (
  joinTime: Date,
  leaveTime: Date | undefined,
  meetingStartTime: Date,
  meetingEndTime: Date
): AttendanceStatus => {
  const lateBoundary = new Date(meetingStartTime.getTime() + LATE_GRACE_MINUTES * 60000);
  const leftEarlyBoundary = new Date(
    meetingEndTime.getTime() - LEFT_EARLY_GRACE_MINUTES * 60000
  );

  const isLate = joinTime > lateBoundary;
  const leftEarly = Boolean(leaveTime && leaveTime < leftEarlyBoundary);

  if (leftEarly) return AttendanceStatus.LeftEarly;
  if (isLate) return AttendanceStatus.Late;
  return AttendanceStatus.Present;
};

export const candidateJoinMeeting = async (
  candidateId: string,
  meetingId: string
): Promise<IAttendanceDocument> => {
  await getCandidateUser(candidateId);
  const meeting = await getMeetingForCandidate(meetingId, candidateId);
  const now = new Date();

  let attendance = await Attendance.findOne({
    meeting: meeting._id,
    candidate: toObjectId(candidateId, "candidate ID"),
  });

  if (attendance?.joinTime && !attendance.leaveTime) {
    throw new AppError("Candidate already joined this meeting", 409);
  }

  const status = computeStatus(now, undefined, meeting.startTime, meeting.endTime);

  if (!attendance) {
    attendance = await Attendance.create({
      meeting: meeting._id,
      candidate: toObjectId(candidateId, "candidate ID"),
      joinTime: now,
      status,
      duration: 0,
    });
  } else {
    attendance.joinTime = now;
    attendance.leaveTime = undefined;
    attendance.duration = 0;
    attendance.status = status;
    await attendance.save();
  }

  await attendance.populate([
    { path: "meeting", select: "title startTime endTime status" },
    { path: "candidate", select: "name email role" },
  ]);

  return attendance;
};

export const candidateLeaveMeeting = async (
  candidateId: string,
  meetingId: string
): Promise<IAttendanceDocument> => {
  await getCandidateUser(candidateId);
  const meeting = await getMeetingForCandidate(meetingId, candidateId);

  const attendance = await Attendance.findOne({
    meeting: meeting._id,
    candidate: toObjectId(candidateId, "candidate ID"),
  });

  if (!attendance || !attendance.joinTime) {
    throw new AppError("Candidate has not joined this meeting", 400);
  }

  if (attendance.leaveTime) {
    throw new AppError("Candidate already left this meeting", 409);
  }

  const leaveTime = new Date();
  attendance.leaveTime = leaveTime;
  attendance.duration = minutesBetween(attendance.joinTime, leaveTime);
  attendance.status = computeStatus(
    attendance.joinTime,
    leaveTime,
    meeting.startTime,
    meeting.endTime
  );
  await attendance.save();

  const candidate = await User.findById(toObjectId(candidateId, "candidate ID")).select(
    "name email"
  );
  const teacher = await User.findById(meeting.teacher).select("name email");

  await createBulkNotifications(
    [
      teacher
        ? {
            userId: teacher._id,
            title: "Attendance marked",
            message: `${candidate?.name ?? "Candidate"} marked ${attendance.status} for "${meeting.title}".`,
            type: NotificationType.AttendanceMarked,
          }
        : null,
      candidate
        ? {
            userId: candidate._id,
            title: "Attendance summary available",
            message: `Your attendance for "${meeting.title}" is ${attendance.status}.`,
            type: NotificationType.AttendanceSummary,
          }
        : null,
    ].filter(
      (
        item
      ): item is {
        userId: Types.ObjectId;
        title: string;
        message: string;
        type: NotificationType;
      } => Boolean(item)
    )
  );

  if (candidate?.email) {
    await sendAttendanceSummaryEmail({
      recipient: { email: candidate.email, name: candidate.name },
      meetingTitle: meeting.title,
      attendanceStatus: attendance.status,
      durationMinutes: attendance.duration,
    });
  }

  await attendance.populate([
    { path: "meeting", select: "title startTime endTime status" },
    { path: "candidate", select: "name email role" },
  ]);
  return attendance;
};

export const getAttendanceByMeeting = async (
  teacherId: string,
  meetingId: string
): Promise<IAttendanceDocument[]> => {
  const meeting = await Meeting.findOne({
    _id: toObjectId(meetingId, "meeting ID"),
    teacher: toObjectId(teacherId, "teacher ID"),
  });
  if (!meeting) {
    throw new AppError("Meeting not found", 404);
  }

  return Attendance.find({ meeting: meeting._id })
    .populate({ path: "candidate", select: "name email role" })
    .populate({ path: "meeting", select: "title startTime endTime status" })
    .sort({ createdAt: -1 });
};

export const getAttendanceByCandidate = async (
  requesterId: string,
  requesterRole: UserRole,
  candidateId: string
): Promise<IAttendanceDocument[]> => {
  const candidateObjectId = toObjectId(candidateId, "candidate ID");

  if (
    requesterRole === UserRole.Candidate &&
    candidateId.toString() !== requesterId.toString()
  ) {
    throw new AppError("You can only access your own attendance", 403);
  }

  if (requesterRole === UserRole.Teacher) {
    const teacherMeetings = await Meeting.find({
      teacher: toObjectId(requesterId, "teacher ID"),
    }).select("_id");

    const meetingIds = teacherMeetings.map((meeting) => meeting._id);

    return Attendance.find({ candidate: candidateObjectId, meeting: { $in: meetingIds } })
      .populate({ path: "candidate", select: "name email role" })
      .populate({ path: "meeting", select: "title startTime endTime status" })
      .sort({ createdAt: -1 });
  }

  return Attendance.find({ candidate: candidateObjectId })
    .populate({ path: "candidate", select: "name email role" })
    .populate({ path: "meeting", select: "title startTime endTime status" })
    .sort({ createdAt: -1 });
};

export const listAttendance = async (
  teacherId: string,
  query: ListAttendanceQuery
): Promise<{
  records: IAttendanceDocument[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> => {
  const teacherMeetings = await Meeting.find({
    teacher: toObjectId(teacherId, "teacher ID"),
  }).select("_id title");
  const meetingIds = teacherMeetings.map((m) => m._id);

  const filter: FilterQuery<IAttendanceDocument> = {
    meeting: { $in: meetingIds },
  };

  if (query.status && Object.values(AttendanceStatus).includes(query.status)) {
    filter.status = query.status;
  }

  if (query.date) {
    const start = new Date(query.date);
    if (!Number.isNaN(start.getTime())) {
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      filter.joinTime = { $gte: start, $lt: end };
    }
  }

  if (query.search?.trim()) {
    const searchRegex = new RegExp(query.search.trim(), "i");
    const candidates = await User.find({
      $or: [{ name: searchRegex }, { email: searchRegex }],
      role: UserRole.Candidate,
    }).select("_id");
    filter.candidate = { $in: candidates.map((c) => c._id) };
  }

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const sortOrder = query.sortOrder === "asc" ? 1 : -1;
  const skip = (page - 1) * limit;

  const [records, total] = await Promise.all([
    Attendance.find(filter)
      .populate({ path: "candidate", select: "name email role" })
      .populate({ path: "meeting", select: "title startTime endTime status" })
      .sort({ joinTime: sortOrder, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Attendance.countDocuments(filter),
  ]);

  return {
    records,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

export const getAttendanceSummary = async (
  teacherId: string
): Promise<{
  present: number;
  late: number;
  leftEarly: number;
  absent: number;
  averageDuration: number;
  total: number;
}> => {
  const teacherMeetings = await Meeting.find({
    teacher: toObjectId(teacherId, "teacher ID"),
  }).select("_id");
  const meetingIds = teacherMeetings.map((meeting) => meeting._id);

  const [records, grouped] = await Promise.all([
    Attendance.find({ meeting: { $in: meetingIds } }).select("duration"),
    Attendance.aggregate<{ _id: AttendanceStatus; count: number }>([
      { $match: { meeting: { $in: meetingIds } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
  ]);

  const summary = {
    present: 0,
    late: 0,
    leftEarly: 0,
    absent: 0,
    averageDuration: 0,
    total: records.length,
  };

  for (const item of grouped) {
    if (item._id === AttendanceStatus.Present) summary.present = item.count;
    if (item._id === AttendanceStatus.Late) summary.late = item.count;
    if (item._id === AttendanceStatus.LeftEarly) summary.leftEarly = item.count;
    if (item._id === AttendanceStatus.Absent) summary.absent = item.count;
  }

  if (records.length > 0) {
    const totalDuration = records.reduce((sum, record) => sum + (record.duration || 0), 0);
    summary.averageDuration = Math.round(totalDuration / records.length);
  }

  return summary;
};

