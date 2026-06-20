import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/rbac.middleware";
import { attachTenantScope } from "../../middleware/tenant.middleware";
import * as ctrl from "./student.controller";

const router = Router();

// Only PRINCIPAL can create/edit/delete students — Teachers get read-only
// access to their own assigned students via the teacher module instead.
router.use(requireAuth, attachTenantScope);

router.get("/", requireRole("PRINCIPAL", "TEACHER"), ctrl.list);
router.get("/:studentId", requireRole("PRINCIPAL", "TEACHER"), ctrl.getOne);
router.post("/", requireRole("PRINCIPAL"), ctrl.create);
router.patch("/:studentId", requireRole("PRINCIPAL"), ctrl.update);
router.delete("/:studentId", requireRole("PRINCIPAL"), ctrl.remove);

export default router;
