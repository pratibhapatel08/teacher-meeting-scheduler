import { Request } from "express";
import { UserRole } from "../types/enums";
import { AppError } from "./AppError";

export const ensureTeacher = (req: Request) => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  if (req.user.role !== UserRole.Teacher) {
    throw new AppError("Only teachers can access reports", 403);
  }

  return req.user;
};
