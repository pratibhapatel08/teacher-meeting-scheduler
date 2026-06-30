import { Request, Response } from "express";
import * as notificationService from "../services/notification.service";
import { AppError } from "../utils/AppError";
import { asyncHandler } from "../middlewares/asyncHandler";

const getUser = (req: Request) => {
  if (!req.user) throw new AppError("Authentication required", 401);
  return req.user;
};

const getParam = (value: string | string[] | undefined, key: string): string => {
  if (typeof value === "string") return value;
  throw new AppError(`Invalid ${key}`, 400);
};

export const getNotifications = asyncHandler(async (req, res) => {
  const user = getUser(req);
  const result = await notificationService.getNotifications(user.userId, {
    page: Number(req.query.page || 1),
    limit: Number(req.query.limit || 10),
    search: typeof req.query.search === "string" ? req.query.search : undefined,
    isRead: typeof req.query.isRead === "string" ? req.query.isRead : undefined,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const user = getUser(req);
  const notification = await notificationService.markNotificationRead(
    user.userId,
    getParam(req.params.id, "notification ID")
  );

  res.status(200).json({
    success: true,
    message: "Notification marked as read",
    data: { notification },
  });
});

export const markAllRead = asyncHandler(async (req, res) => {
  const user = getUser(req);
  const modifiedCount = await notificationService.markAllNotificationsRead(user.userId);

  res.status(200).json({
    success: true,
    message: "All notifications marked as read",
    data: { modifiedCount },
  });
});

export const deleteNotification = asyncHandler(async (req, res) => {
  const user = getUser(req);
  await notificationService.deleteNotification(
    user.userId,
    getParam(req.params.id, "notification ID")
  );

  res.status(200).json({
    success: true,
    message: "Notification deleted successfully",
  });
});

