import { Request, Response } from "express";
import * as reportsService from "../services/reports.service";
import { AttendanceStatus } from "../types/enums";
import { asyncHandler } from "../middlewares/asyncHandler";
import { ensureTeacher } from "../utils/ensureTeacher";

const getQueryValue = (value: unknown): string | undefined =>
  typeof value === "string" ? value : undefined;

export const getAttendanceReport = asyncHandler(async (req, res) => {
  const user = ensureTeacher(req);
  const report = await reportsService.getAttendanceReport(user.userId, {
    search: getQueryValue(req.query.search),
    status: getQueryValue(req.query.status) as AttendanceStatus | undefined,
    startDate: getQueryValue(req.query.startDate),
    endDate: getQueryValue(req.query.endDate),
    page: Number(getQueryValue(req.query.page) || 1),
    limit: Number(getQueryValue(req.query.limit) || 10),
  });

  res.status(200).json({
    success: true,
    data: report,
  });
});

export const getMeetingsReport = asyncHandler(async (req, res) => {
  const user = ensureTeacher(req);
  const report = await reportsService.getMeetingsReport(user.userId);

  res.status(200).json({
    success: true,
    data: report,
  });
});

export const getDashboardReport = asyncHandler(async (req, res) => {
  const user = ensureTeacher(req);
  const report = await reportsService.getDashboardReport(user.userId);

  res.status(200).json({
    success: true,
    data: report,
  });
});

export const exportPdf = asyncHandler(async (req, res) => {
  const user = ensureTeacher(req);
  const pdfBuffer = await reportsService.buildAttendancePdf(user.userId, {
    search: getQueryValue(req.query.search),
    status: getQueryValue(req.query.status) as AttendanceStatus | undefined,
    startDate: getQueryValue(req.query.startDate),
    endDate: getQueryValue(req.query.endDate),
  });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="attendance-report-${Date.now()}.pdf"`
  );
  res.status(200).send(pdfBuffer);
});

export const exportExcel = asyncHandler(async (req, res) => {
  const user = ensureTeacher(req);
  const excelBuffer = await reportsService.buildAttendanceExcel(user.userId, {
    search: getQueryValue(req.query.search),
    status: getQueryValue(req.query.status) as AttendanceStatus | undefined,
    startDate: getQueryValue(req.query.startDate),
    endDate: getQueryValue(req.query.endDate),
  });

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="attendance-report-${Date.now()}.xlsx"`
  );
  res.status(200).send(excelBuffer);
});

