import { Router } from "express";
import { authLimiter } from "../../middleware/rateLimit.middleware";
import * as ctrl from "./auth.controller";

const router = Router();

router.post("/register-school", authLimiter, ctrl.registerSchool);
router.post("/login", authLimiter, ctrl.staffLogin);
router.post("/super-admin-login", authLimiter, ctrl.superAdminLogin);
router.post("/student-login", authLimiter, ctrl.studentLogin);
router.post("/refresh", ctrl.refreshStaff);
router.post("/student-refresh", ctrl.refreshStudent);

export default router;
