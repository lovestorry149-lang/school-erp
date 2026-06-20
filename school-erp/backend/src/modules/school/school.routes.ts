import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/rbac.middleware";
import { attachTenantScope } from "../../middleware/tenant.middleware";
import * as ctrl from "./school.controller";

const router = Router();

// Principal-scoped: operates on the principal's own school only.
router.put("/setup", requireAuth, requireRole("PRINCIPAL"), attachTenantScope, ctrl.setup);
router.get("/profile", requireAuth, requireRole("PRINCIPAL", "TEACHER"), attachTenantScope, ctrl.getProfile);

// Super Admin only: cross-tenant by design, never gated by attachTenantScope.
router.get("/", requireAuth, requireRole("SUPER_ADMIN"), ctrl.listAll);
router.post("/:schoolId/block", requireAuth, requireRole("SUPER_ADMIN"), ctrl.block);
router.post("/:schoolId/unblock", requireAuth, requireRole("SUPER_ADMIN"), ctrl.unblock);

export default router;
