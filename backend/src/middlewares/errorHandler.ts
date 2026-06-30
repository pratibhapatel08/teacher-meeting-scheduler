import { Request, Response, NextFunction } from "express";
import { Error as MongooseError } from "mongoose";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";
import { logger } from "../utils/logger";

interface ErrorResponse {
  success: false;
  message: string;
  stack?: string;
}

const resolveError = (
  err: Error
): { statusCode: number; message: string; isOperational: boolean } => {
  if (err instanceof AppError) {
    return {
      statusCode: err.statusCode,
      message: err.message,
      isOperational: err.isOperational,
    };
  }

  if (err instanceof MongooseError.CastError) {
    return {
      statusCode: 400,
      message: "Invalid resource identifier",
      isOperational: true,
    };
  }

  if (err instanceof MongooseError.ValidationError) {
    return {
      statusCode: 400,
      message: Object.values(err.errors)
        .map((validationErr) => validationErr.message)
        .join(", "),
      isOperational: true,
    };
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    return {
      statusCode: 401,
      message: "Invalid or expired token",
      isOperational: true,
    };
  }

  if (err.name === "SyntaxError" && "body" in err) {
    return {
      statusCode: 400,
      message: "Invalid JSON payload",
      isOperational: true,
    };
  }

  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code: number }).code === 11000
  ) {
    return {
      statusCode: 409,
      message: "Duplicate entry",
      isOperational: true,
    };
  }

  return {
    statusCode: 500,
    message:
      env.nodeEnv !== "production" ? err.message : "Internal server error",
    isOperational: false,
  };
};

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const { statusCode, message, isOperational } = resolveError(err);

  logger.error(message, {
    statusCode,
    requestId: req.requestId,
    path: req.originalUrl,
    method: req.method,
    stack: err.stack,
    isOperational,
  });

  const response: ErrorResponse = {
    success: false,
    message,
  };

  if (env.nodeEnv !== "production" && err.stack) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};
