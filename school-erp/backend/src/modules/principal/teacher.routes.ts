import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/rbac.middleware";
import { attachTenantScope } from "../../middleware/tenant.middleware";
import * as ctrl from "./teacher.controller";

const router = Router();
router.use(requireAuth, attachTenantScope, requireRole("PRINCIPAL")); // teacher mgmt is principal-only, full stop

router.get("/", ctrl.list);
router.post("/", ctrl.create);
router.delete("/:teacherId", ctrl.deactivate);

export default router;
