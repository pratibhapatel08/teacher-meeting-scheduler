import PDFDocument from "pdfkit";
import ExcelJS from "exceljs";
import { FilterQuery, Types } from "mongoose";
import { Attendance, IAttendanceDocument } from "../models/Attendance";
import { Meeting } from "../models/Meeting";
import { User } from "../models/User";
import { AttendanceStatus, MeetingStatus, UserRole } from "../types/enums";
import { AppError } from "../utils/AppError";

type AttendanceReportQuery = {
  search?: string;
  status?: AttendanceStatus;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
};

type AttendanceReportResult = {
  rows: Array<{
    id: string;
    meetingName: string;
    candidateName: string;
    candidateEmail: string;
    joinTime?: Date;
    leaveTime?: Date;
    duration: number;
    status: AttendanceStatus;
  }>;
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

const toObjectId = (id: string, fieldName: string): Types.ObjectId => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${fieldName}`, 400);
  }
  return new Types.ObjectId(id);
};

const getTeacherMeetingIds = async (teacherId: string): Promise<Types.ObjectId[]> => {
  const meetings = await Meeting.find({
    teacher: toObjectId(teacherId, "teacher ID"),
  }).select("_id");

  return meetings.map((meeting) => meeting._id);
};

export const getDashboardReport = async (teacherId: string) => {
  const meetingIds = await getTeacherMeetingIds(teacherId);

  const [totalMeetings, candidateGroups, attendanceRows] = await Promise.all([
    Meeting.countDocuments({ teacher: toObjectId(teacherId, "teacher ID") }),
    Meeting.aggregate<{ _id: Types.ObjectId }>([
      { $match: { teacher: toObjectId(teacherId, "teacher ID") } },
      { $unwind: "$candidates" },
      { $group: { _id: "$candidates" } },
    ]),
    Attendance.find({ meeting: { $in: meetingIds } }).select("status duration"),
  ]);

  const totalCandidates = candidateGroups.length;
  const totalAttendance = attendanceRows.length;
  const presentCount = attendanceRows.filter(
    (row) =>
      row.status === AttendanceStatus.Present ||
      row.status === AttendanceStatus.Late ||
      row.status === AttendanceStatus.LeftEarly
  ).length;
  const absentCount = attendanceRows.filter(
    (row) => row.status === AttendanceStatus.Absent
  ).length;

  const attendancePercentage =
    totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;
  const noShowPercentage =
    totalAttendance > 0 ? Math.round((absentCount / totalAttendance) * 100) : 0;
  const averageMeetingDuration =
    totalAttendance > 0
      ? Math.round(
          attendanceRows.reduce((sum, row) => sum + (row.duration || 0), 0) /
            totalAttendance
        )
      : 0;

  const present = attendanceRows.filter(
    (row) => row.status === AttendanceStatus.Present
  ).length;
  const late = attendanceRows.filter((row) => row.status === AttendanceStatus.Late).length;
  const absent = absentCount;

  return {
    totalMeetings,
    totalCandidates,
    attendancePercentage,
    noShowPercentage,
    averageMeetingDuration,
    stats: {
      present,
      late,
      absent,
    },
  };
};

export const getMeetingsReport = async (teacherId: string) => {
  const teacherObjectId = toObjectId(teacherId, "teacher ID");
  const meetingIds = await getTeacherMeetingIds(teacherId);

  const [meetings, attendanceRows] = await Promise.all([
    Meeting.find({ teacher: teacherObjectId }).select("status startTime"),
    Attendance.find({ meeting: { $in: meetingIds } }).select("status joinTime"),
  ]);

  const meetingStatus = [
    {
      name: "Scheduled",
      value: meetings.filter((m) => m.status === MeetingStatus.Scheduled).length,
    },
    {
      name: "Completed",
      value: meetings.filter((m) => m.status === MeetingStatus.Completed).length,
    },
    {
      name: "Cancelled",
      value: meetings.filter((m) => m.status === MeetingStatus.Cancelled).length,
    },
  ];

  const now = new Date();
  const monthlyMeetings = Array.from({ length: 12 }).map((_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
    const monthLabel = date.toLocaleDateString("en-US", { month: "short" });
    const count = meetings.filter(
      (meeting) =>
        meeting.startTime.getFullYear() === date.getFullYear() &&
        meeting.startTime.getMonth() === date.getMonth()
    ).length;
    return { month: monthLabel, meetings: count };
  });

  const attendanceTrend = Array.from({ length: 7 }).map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const label = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });

    const dayRows = attendanceRows.filter((row) => {
      if (!row.joinTime) return false;
      return row.joinTime.toDateString() === date.toDateString();
    });

    const attended = dayRows.filter(
      (row) =>
        row.status === AttendanceStatus.Present ||
        row.status === AttendanceStatus.Late ||
        row.status === AttendanceStatus.LeftEarly
    ).length;
    const trendPct =
      dayRows.length > 0 ? Math.round((attended / dayRows.length) * 100) : 0;

    return {
      date: label,
      attendance: trendPct,
    };
  });

  return {
    meetingStatus,
    monthlyMeetings,
    attendanceTrend,
  };
};

export const getAttendanceReport = async (
  teacherId: string,
  query: AttendanceReportQuery
): Promise<AttendanceReportResult> => {
  const meetingIds = await getTeacherMeetingIds(teacherId);

  const filter: FilterQuery<IAttendanceDocument> = {
    meeting: { $in: meetingIds },
  };

  if (query.status && Object.values(AttendanceStatus).includes(query.status)) {
    filter.status = query.status;
  }

  if (query.startDate || query.endDate) {
    const start = query.startDate ? new Date(query.startDate) : undefined;
    const end = query.endDate ? new Date(query.endDate) : undefined;

    if (start && !Number.isNaN(start.getTime())) {
      filter.joinTime = { ...(filter.joinTime as object), $gte: start };
    }
    if (end && !Number.isNaN(end.getTime())) {
      const endOfDay = new Date(end);
      endOfDay.setHours(23, 59, 59, 999);
      filter.joinTime = { ...(filter.joinTime as object), $lte: endOfDay };
    }
  }

  if (query.search?.trim()) {
    const searchRegex = new RegExp(query.search.trim(), "i");
    const [candidates, meetings] = await Promise.all([
      User.find({
        $or: [{ name: searchRegex }, { email: searchRegex }],
        role: UserRole.Candidate,
      }).select("_id"),
      Meeting.find({
        _id: { $in: meetingIds },
        title: searchRegex,
      }).select("_id"),
    ]);

    filter.$or = [
      { candidate: { $in: candidates.map((c) => c._id) } },
      { meeting: { $in: meetings.map((m) => m._id) } },
    ];
  }

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const [records, total] = await Promise.all([
    Attendance.find(filter)
      .populate({ path: "meeting", select: "title" })
      .populate({ path: "candidate", select: "name email" })
      .sort({ joinTime: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Attendance.countDocuments(filter),
  ]);

  return {
    rows: records.map((record) => ({
      id: record._id.toString(),
      meetingName:
        typeof record.meeting === "object" && record.meeting
          ? (record.meeting as { title?: string }).title ?? "Unknown Meeting"
          : "Unknown Meeting",
      candidateName:
        typeof record.candidate === "object" && record.candidate
          ? (record.candidate as { name?: string }).name ?? "Unknown Candidate"
          : "Unknown Candidate",
      candidateEmail:
        typeof record.candidate === "object" && record.candidate
          ? (record.candidate as { email?: string }).email ?? "-"
          : "-",
      joinTime: record.joinTime,
      leaveTime: record.leaveTime,
      duration: record.duration || 0,
      status: record.status,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

export const buildAttendancePdf = async (
  teacherId: string,
  query: AttendanceReportQuery
): Promise<Buffer> => {
  const report = await getAttendanceReport(teacherId, {
    ...query,
    page: 1,
    limit: 1000,
  });

  const doc = new PDFDocument({ margin: 36, size: "A4" });
  const chunks: Buffer[] = [];

  return new Promise((resolve) => {
    doc.on("data", (chunk) => chunks.push(chunk as Buffer));
    doc.on("end", () => resolve(Buffer.concat(chunks)));

    doc.fontSize(16).text("Teacher Meeting Scheduler - Attendance Report");
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor("gray").text(`Generated: ${new Date().toISOString()}`);
    doc.fillColor("black").moveDown();

    report.rows.forEach((row, index) => {
      doc
        .fontSize(10)
        .text(
          `${index + 1}. ${row.meetingName} | ${row.candidateName} | Join: ${
            row.joinTime ? row.joinTime.toISOString() : "-"
          } | Leave: ${
            row.leaveTime ? row.leaveTime.toISOString() : "-"
          } | Duration: ${row.duration} min | ${row.status}`
        );
      doc.moveDown(0.2);
    });

    doc.end();
  });
};

export const buildAttendanceExcel = async (
  teacherId: string,
  query: AttendanceReportQuery
): Promise<Buffer> => {
  const report = await getAttendanceReport(teacherId, {
    ...query,
    page: 1,
    limit: 1000,
  });

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Attendance Report");

  sheet.columns = [
    { header: "Meeting Name", key: "meetingName", width: 30 },
    { header: "Candidate", key: "candidateName", width: 24 },
    { header: "Candidate Email", key: "candidateEmail", width: 30 },
    { header: "Join Time", key: "joinTime", width: 24 },
    { header: "Leave Time", key: "leaveTime", width: 24 },
    { header: "Duration (min)", key: "duration", width: 14 },
    { header: "Attendance Status", key: "status", width: 18 },
  ];

  report.rows.forEach((row) => {
    sheet.addRow({
      meetingName: row.meetingName,
      candidateName: row.candidateName,
      candidateEmail: row.candidateEmail,
      joinTime: row.joinTime ? row.joinTime.toISOString() : "-",
      leaveTime: row.leaveTime ? row.leaveTime.toISOString() : "-",
      duration: row.duration,
      status: row.status,
    });
  });

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
};

