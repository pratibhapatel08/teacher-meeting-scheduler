import { Error as MongooseError } from "mongoose";
import { AppError } from "./AppError";

export const handleMongooseError = (
  error: unknown,
  duplicateMessage = "Duplicate entry"
): never => {
  if (error instanceof MongooseError.ValidationError) {
    const message = Object.values(error.errors)
      .map((err) => err.message)
      .join(", ");
    throw new AppError(message, 400);
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: number }).code === 11000
  ) {
    throw new AppError(duplicateMessage, 409);
  }

  throw error;
};
