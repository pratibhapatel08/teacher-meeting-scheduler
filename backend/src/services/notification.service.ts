import { Types } from "mongoose";
import { Notification, INotificationDocument } from "../models/Notification";
import { NotificationType } from "../types/enums";
import { AppError } from "../utils/AppError";

type CreateNotificationInput = {
  userId: string | Types.ObjectId;
  title: string;
  message: string;
  type: NotificationType;
};

export const createNotification = async (
  input: CreateNotificationInput
): Promise<INotificationDocument> => {
  return Notification.create({
    user: input.userId,
    title: input.title,
    message: input.message,
    type: input.type,
    isRead: false,
  });
};

export const createBulkNotifications = async (
  inputs: CreateNotificationInput[]
): Promise<void> => {
  if (inputs.length === 0) return;
  await Notification.insertMany(
    inputs.map((input) => ({
      user: input.userId,
      title: input.title,
      message: input.message,
      type: input.type,
      isRead: false,
    }))
  );
};

export const getNotifications = async (
  userId: string,
  query: { page?: number; limit?: number; search?: string; isRead?: string }
) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter: {
    user: Types.ObjectId;
    isRead?: boolean;
    $or?: Array<{ title?: RegExp; message?: RegExp }>;
  } = {
    user: new Types.ObjectId(userId),
  };

  if (query.isRead === "true") filter.isRead = true;
  if (query.isRead === "false") filter.isRead = false;
  if (query.search?.trim()) {
    const regex = new RegExp(query.search.trim(), "i");
    filter.$or = [{ title: regex }, { message: regex }];
  }

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: new Types.ObjectId(userId), isRead: false }),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

export const markNotificationRead = async (
  userId: string,
  notificationId: string
): Promise<INotificationDocument> => {
  if (!Types.ObjectId.isValid(notificationId)) {
    throw new AppError("Invalid notification ID", 400);
  }

  const updated = await Notification.findOneAndUpdate(
    { _id: notificationId, user: new Types.ObjectId(userId) },
    { isRead: true },
    { new: true }
  );
  if (!updated) {
    throw new AppError("Notification not found", 404);
  }

  return updated;
};

export const markAllNotificationsRead = async (userId: string): Promise<number> => {
  const result = await Notification.updateMany(
    { user: new Types.ObjectId(userId), isRead: false },
    { isRead: true }
  );
  return result.modifiedCount;
};

export const deleteNotification = async (
  userId: string,
  notificationId: string
): Promise<void> => {
  if (!Types.ObjectId.isValid(notificationId)) {
    throw new AppError("Invalid notification ID", 400);
  }

  const deleted = await Notification.findOneAndDelete({
    _id: notificationId,
    user: new Types.ObjectId(userId),
  });
  if (!deleted) {
    throw new AppError("Notification not found", 404);
  }
};

