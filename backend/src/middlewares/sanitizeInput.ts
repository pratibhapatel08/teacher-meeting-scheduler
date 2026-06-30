import { Request, Response, NextFunction } from "express";
import mongoSanitize from "express-mongo-sanitize";
import hpp from "hpp";

const trimStringValues = (value: unknown): unknown => {
  if (typeof value === "string") {
    return value.trim();
  }

  if (Array.isArray(value)) {
    return value.map(trimStringValues);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, nested]) => [key, trimStringValues(nested)])
    );
  }

  return value;
};

export const preventNoSqlInjection = mongoSanitize({
  replaceWith: "_",
});

export const preventHttpParameterPollution = hpp();

export const trimRequestBody = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  if (req.body && typeof req.body === "object" && !Array.isArray(req.body)) {
    req.body = trimStringValues(req.body);
  }

  next();
};
