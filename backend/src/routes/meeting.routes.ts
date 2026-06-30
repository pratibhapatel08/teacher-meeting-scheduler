import { Router } from "express";
import * as meetingController from "../controllers/meeting.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { UserRole } from "../types/enums";

const router = Router();

router.use(authenticate, authorize(UserRole.Teacher));

router.post("/", meetingController.createMeeting);
router.get("/", meetingController.getMeetings);
router.get("/:id", meetingController.getMeetingById);
router.put("/:id", meetingController.updateMeeting);
router.delete("/:id", meetingController.deleteMeeting);

export default router;
