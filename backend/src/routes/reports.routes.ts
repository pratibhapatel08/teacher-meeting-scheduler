import { Router } from "express";
import * as reportsController from "../controllers/reports.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { UserRole } from "../types/enums";

const router = Router();

router.use(authenticate, authorize(UserRole.Teacher));

router.get("/attendance", reportsController.getAttendanceReport);
router.get("/meetings", reportsController.getMeetingsReport);
router.get("/dashboard", reportsController.getDashboardReport);
router.get("/export/pdf", reportsController.exportPdf);
router.get("/export/excel", reportsController.exportExcel);

export default router;

