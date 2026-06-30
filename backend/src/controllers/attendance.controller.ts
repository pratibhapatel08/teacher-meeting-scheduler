import { Request, Response } from "express";
import * as attendanceService from "../services/attendance.service";
import { AttendanceStatus, UserRole } from "../types/enums";
import { AppError } from "../utils/AppError";
import { asyncHandler } from "../middlewares/asyncHandler";

const ensureAuthenticated = (req: Request) => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }
  return req.user;
};

const getParam = (value: string | string[] | undefined, key: string): string => {
  if (typeof value === "string") return value;
  throw new AppError(`Invalid ${key}`, 400);
};

export const candidateJoinMeeting = asyncHandler(async (req, res) => {
  const user = ensureAuthenticated(req);

  const attendance = await attendanceService.candidateJoinMeeting(
    user.userId,
    req.body.meetingId as string
  );

  res.status(200).json({
    success: true,
    message: "Candidate joined meeting successfully",
    data: { attendance },
  });
});

export const candidateLeaveMeeting = asyncHandler(async (req, res) => {
  const user = ensureAuthenticated(req);

  const attendance = await attendanceService.candidateLeaveMeeting(
    user.userId,
    req.body.meetingId as string
  );

  res.status(200).json({
    success: true,
    message: "Candidate left meeting successfully",
    data: { attendance },
  });
});

export const getAttendanceByMeeting = asyncHandler(async (req, res) => {
  const user = ensureAuthenticated(req);

  const records = await attendanceService.getAttendanceByMeeting(
    user.userId,
    getParam(req.params.meetingId, "meeting ID")
  );

  res.status(200).json({
    success: true,
    data: { records },
  });
});

export const getAttendanceByCandidate = asyncHandler(async (req, res) => {
  const user = ensureAuthenticated(req);

  const records = await attendanceService.getAttendanceByCandidate(
    user.userId,
    user.role as UserRole,
    getParam(req.params.candidateId, "candidate ID")
  );

  res.status(200).json({
    success: true,
    data: { records },
  });
});

export const listAttendance = asyncHandler(async (req, res) => {
  const user = ensureAuthenticated(req);

  const result = await attendanceService.listAttendance(user.userId, {
    search: req.query.search as string | undefined,
    status: req.query.status as AttendanceStatus | undefined,
    date: req.query.date as string | undefined,
    page: Number(req.query.page || 1),
    limit: Number(req.query.limit || 10),
    sortOrder: (req.query.sortOrder as "asc" | "desc") || "desc",
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getAttendanceSummary = asyncHandler(async (req, res) => {
  const user = ensureAuthenticated(req);

  const summary = await attendanceService.getAttendanceSummary(user.userId);

  res.status(200).json({
    success: true,
    data: { summary },
  });
});
