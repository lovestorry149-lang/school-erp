import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/rbac.middleware";
import { attachTenantScope } from "../../middleware/tenant.middleware";
import * as ctrl from "./studentDashboard.controller";

const router = Router();

// Authenticated student self-service — req.auth.sub IS the student's own id
// (students don't have a separate User row), so there is no :studentId
// param anywhere here. A student can never pass another student's id.
router.get("/me/profile", requireAuth, requireRole("STUDENT"), attachTenantScope, ctrl.profile);
router.get("/me/attendance", requireAuth, requireRole("STUDENT"), attachTenantScope, ctrl.attendance);
router.get("/me/results", requireAuth, requireRole("STUDENT"), attachTenantScope, ctrl.results);
router.get("/me/fees", requireAuth, requireRole("STUDENT"), attachTenantScope, ctrl.fees);

// Public shareable profile — intentionally no auth middleware.
router.get("/public/:slug", ctrl.publicProfile);

export default router;
