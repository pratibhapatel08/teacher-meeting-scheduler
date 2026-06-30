import cors from "cors";
import express, { Application } from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env";
import { setupSwagger } from "./config/swagger";
import { errorHandler } from "./middlewares/errorHandler";
import { notFound } from "./middlewares/notFound";
import { generalRateLimiter } from "./middlewares/rateLimiter";
import { requestContext } from "./middlewares/requestContext";
import {
  preventHttpParameterPollution,
  preventNoSqlInjection,
  trimRequestBody,
} from "./middlewares/sanitizeInput";
import apiRoutes from "./routes";

const createApp = (): Application => {
  const app = express();

  if (env.trustProxy) {
    app.set("trust proxy", 1);
  }

  app.disable("x-powered-by");

  app.use(requestContext);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
      referrerPolicy: { policy: "no-referrer" },
    })
  );
  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
    })
  );
  app.use(
    morgan(env.nodeEnv === "production" ? "combined" : "dev", {
      skip: (req) => req.url === "/api/health",
    })
  );
  app.use(generalRateLimiter);
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  // app.use(preventNoSqlInjection);
  app.use(preventHttpParameterPollution);
  app.use(trimRequestBody);

  setupSwagger(app);

  app.use("/api", apiRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

export default createApp;
