import { env } from "../config/env";

type LogLevel = "error" | "warn" | "info" | "debug";

interface LogMeta {
  [key: string]: unknown;
}

const LOG_LEVELS: Record<LogLevel, number> = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

const currentLogLevel: LogLevel =
  env.nodeEnv === "production" ? "info" : "debug";

const shouldLog = (level: LogLevel): boolean => {
  return LOG_LEVELS[level] <= LOG_LEVELS[currentLogLevel];
};

const formatMessage = (
  level: LogLevel,
  message: string,
  meta?: LogMeta
): string => {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(meta && Object.keys(meta).length > 0 ? { meta } : {}),
  };

  return JSON.stringify(entry);
};

const log = (level: LogLevel, message: string, meta?: LogMeta): void => {
  if (!shouldLog(level)) {
    return;
  }

  const formatted = formatMessage(level, message, meta);

  switch (level) {
    case "error":
      console.error(formatted);
      break;
    case "warn":
      console.warn(formatted);
      break;
    case "info":
      console.info(formatted);
      break;
    case "debug":
      console.debug(formatted);
      break;
  }
};

export const logger = {
  error: (message: string, meta?: LogMeta) => log("error", message, meta),
  warn: (message: string, meta?: LogMeta) => log("warn", message, meta),
  info: (message: string, meta?: LogMeta) => log("info", message, meta),
  debug: (message: string, meta?: LogMeta) => log("debug", message, meta),
};
