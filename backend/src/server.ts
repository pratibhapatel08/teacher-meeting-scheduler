import createApp from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { env } from "./config/env";
import { logger } from "./utils/logger";

const app = createApp();
const SHUTDOWN_TIMEOUT_MS = 10_000;

let isShuttingDown = false;

const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();

    const server = app.listen(env.port, () => {
      logger.info(`Server running on port ${env.port}`, {
        nodeEnv: env.nodeEnv,
        swaggerEnabled: env.swaggerEnabled,
      });
    });

    const shutdown = (signal: string) => {
      if (isShuttingDown) {
        return;
      }

      isShuttingDown = true;
      logger.info(`${signal} received. Shutting down gracefully...`);

      const forceExitTimer = setTimeout(() => {
        logger.error("Forced shutdown after timeout");
        process.exit(1);
      }, SHUTDOWN_TIMEOUT_MS);

      server.close(async () => {
        clearTimeout(forceExitTimer);

        try {
          await disconnectDatabase();
          logger.info("Server closed successfully");
          process.exit(0);
        } catch (error) {
          logger.error("Error during shutdown", { error });
          process.exit(1);
        }
      });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));

    process.on("unhandledRejection", (reason) => {
      logger.error("Unhandled promise rejection", {
        reason: reason instanceof Error ? reason.message : reason,
      });
    });

    process.on("uncaughtException", (error) => {
      logger.error("Uncaught exception", {
        message: error.message,
        stack: error.stack,
      });
      shutdown("uncaughtException");
    });
  } catch (error) {
    logger.error("Failed to start server", { error });
    process.exit(1);
  }
};

startServer();
