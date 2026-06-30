import mongoose from "mongoose";
import { Router, Request, Response } from "express";

const router = Router();

router.get("/health", (_req: Request, res: Response) => {
  const isDatabaseConnected = mongoose.connection.readyState === 1;

  if (!isDatabaseConnected) {
    res.status(503).json({
      success: false,
      message: "Service unavailable",
    });
    return;
  }

  res.status(200).json({
    success: true,
    message: "Server is running",
  });
});

export default router;
