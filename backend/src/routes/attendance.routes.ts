import { Router } from "express";
import * as attendanceController from "../controllers/attendance.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { UserRole } from "../types/enums";

const router = Router();

router.use(authenticate);

router.post(
  "/join",
  authorize(UserRole.Candidate),
  attendanceController.candidateJoinMeeting
);
router.post(
  "/leave",
  authorize(UserRole.Candidate),
  attendanceController.candidateLeaveMeeting
);
router.get(
  "/",
  authorize(UserRole.Teacher),
  attendanceController.listAttendance
);
router.get(
  "/summary",
  authorize(UserRole.Teacher),
  attendanceController.getAttendanceSummary
);
router.get(
  "/meeting/:meetingId",
  authorize(UserRole.Teacher),
  attendanceController.getAttendanceByMeeting
);
router.get("/candidate/:candidateId", attendanceController.getAttendanceByCandidate);

export default router;
