import { Router } from "express";
import attendanceRoutes from "./attendance.routes";
import authRoutes from "./auth.routes";
import healthRoutes from "./health.routes";
import meetingRoutes from "./meeting.routes";
import notificationRoutes from "./notification.routes";
import reportsRoutes from "./reports.routes";

const router = Router();

router.use(healthRoutes);
router.use("/auth", authRoutes);
router.use("/meetings", meetingRoutes);
router.use("/attendance", attendanceRoutes);
router.use("/reports", reportsRoutes);
router.use("/notifications", notificationRoutes);

export default router;
