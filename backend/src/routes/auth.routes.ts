import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authRateLimiter } from "../middlewares/rateLimiter";

const router = Router();

router.use(authRateLimiter);

router.post("/register/teacher", authController.registerTeacher);
router.post("/register/candidate", authController.registerCandidate);
router.post("/login", authController.login);
router.get("/google", authController.googleAuth);
router.get("/google/callback", authController.googleCallback);
router.get("/me", authenticate, authController.getMe);
router.post("/logout", authenticate, authController.logout);

export default router;
