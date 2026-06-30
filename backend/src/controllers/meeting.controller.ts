import { Request, Response } from "express";
import { IMeetingDocument } from "../models/Meeting";
import { MeetingStatus, MeetingType } from "../types/enums";
import * as meetingService from "../services/meeting.service";
import { asyncHandler } from "../middlewares/asyncHandler";
import { AppError } from "../utils/AppError";

const formatMeeting = (meeting: IMeetingDocument) => ({
  id: meeting._id,
  title: meeting.title,
  description: meeting.description,
  meetingType: meeting.meetingType,
  teacher: meeting.teacher,
  candidates: meeting.candidates,
  startTime: meeting.startTime,
  endTime: meeting.endTime,
  meetLink: meeting.meetLink,
  status: meeting.status,
  notes: meeting.notes,
  createdAt: meeting.createdAt,
  updatedAt: meeting.updatedAt,
});

const parseQueryNumber = (value: unknown, defaultValue: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : defaultValue;
};

export const createMeeting = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    meetingType,
    candidates,
    startTime,
    endTime,
    meetLink,
    notes,
  } = req.body;

  const meeting = await meetingService.createMeeting(req.user!.userId, {
    title,
    description,
    meetingType,
    candidates,
    startTime,
    endTime,
    meetLink,
    notes,
  });

  res.status(201).json({
    success: true,
    message: "Meeting created successfully",
    data: {
      meeting: formatMeeting(meeting),
    },
  });
});

export const getMeetings = asyncHandler(async (req, res) => {
  const result = await meetingService.getMeetings(req.user!.userId, {
    search: req.query.search as string | undefined,
    status: req.query.status as MeetingStatus | undefined,
    meetingType: req.query.meetingType as MeetingType | undefined,
    startDate: req.query.startDate as string | undefined,
    endDate: req.query.endDate as string | undefined,
    page: parseQueryNumber(req.query.page, 1),
    limit: parseQueryNumber(req.query.limit, 10),
    sortOrder: (req.query.sortOrder as "asc" | "desc") || "desc",
  });

  res.status(200).json({
    success: true,
    data: {
      meetings: result.meetings.map(formatMeeting),
      pagination: result.pagination,
    },
  });
});

const getParamId = (id: string | string[] | undefined): string => {
  if (typeof id === "string") {
    return id;
  }

  throw new AppError("Invalid route parameter", 400);
};

export const getMeetingById = asyncHandler(async (req, res) => {
  const meeting = await meetingService.getMeetingById(
    getParamId(req.params.id),
    req.user!.userId
  );

  res.status(200).json({
    success: true,
    data: {
      meeting: formatMeeting(meeting),
    },
  });
});

export const updateMeeting = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    meetingType,
    candidates,
    startTime,
    endTime,
    meetLink,
    status,
    notes,
  } = req.body;

  const meeting = await meetingService.updateMeeting(
    getParamId(req.params.id),
    req.user!.userId,
    {
      title,
      description,
      meetingType,
      candidates,
      startTime,
      endTime,
      meetLink,
      status,
      notes,
    }
  );

  res.status(200).json({
    success: true,
    message: "Meeting updated successfully",
    data: {
      meeting: formatMeeting(meeting),
    },
  });
});

export const deleteMeeting = asyncHandler(async (req, res) => {
  await meetingService.deleteMeeting(getParamId(req.params.id), req.user!.userId);

  res.status(200).json({
    success: true,
    message: "Meeting deleted successfully",
  });
});
