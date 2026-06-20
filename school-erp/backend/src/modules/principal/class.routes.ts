import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/rbac.middleware";
import { attachTenantScope } from "../../middleware/tenant.middleware";
import * as classService from "./class.service";

const router = Router();
router.use(requireAuth, attachTenantScope);

router.get("/", requireRole("PRINCIPAL", "TEACHER"), async (req, res, next) => {
  try {
    res.json({ classes: await classService.listClasses(req.schoolId!) });
  } catch (err) {
    next(err);
  }
});

router.post("/", requireRole("PRINCIPAL"), async (req, res, next) => {
  try {
    const { name } = z.object({ name: z.string().min(1) }).parse(req.body);
    res.status(201).json({ class: await classService.createClass(req.schoolId!, name) });
  } catch (err) {
    next(err);
  }
});

router.post("/:classId/sections", requireRole("PRINCIPAL"), async (req, res, next) => {
  try {
    const { name } = z.object({ name: z.string().min(1) }).parse(req.body);
    res.status(201).json({ section: await classService.createSection(req.schoolId!, req.params.classId, name) });
  } catch (err) {
    next(err);
  }
});

export default router;
