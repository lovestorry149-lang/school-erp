import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/rbac.middleware";
import { attachTenantScope } from "../../middleware/tenant.middleware";
import * as svc from "./teacherDashboard.service";

const router = Router();
router.use(requireAuth, requireRole("TEACHER"), attachTenantScope);

router.get("/me/students", async (req, res, next) => {
  try {
    res.json({ sections: await svc.getAssignedStudents(req.schoolId!, req.auth!.sub) });
  } catch (err) {
    next(err);
  }
});

const attendanceSchema = z.object({
  sectionId: z.string(),
  date: z.string(),
  records: z.array(z.object({ studentId: z.string(), status: z.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED"]) })),
});

router.post("/attendance", async (req, res, next) => {
  try {
    const input = attendanceSchema.parse(req.body);
    res.json(await svc.markAttendance(req.schoolId!, req.auth!.sub, input));
  } catch (err) {
    next(err);
  }
});

const resultSchema = z.object({
  studentId: z.string(),
  examName: z.string(),
  subject: z.string(),
  marksObtained: z.number(),
  totalMarks: z.number(),
  grade: z.string().optional(),
  examDate: z.string(),
});

router.post("/results", async (req, res, next) => {
  try {
    const input = resultSchema.parse(req.body);
    res.status(201).json({ result: await svc.addResult(req.schoolId!, req.auth!.sub, input) });
  } catch (err) {
    next(err);
  }
});

// NOTE: there is intentionally no DELETE /students, POST /teachers, or
// PATCH /school here — those routes simply don't exist for the TEACHER
// role, which is a stronger guarantee than a permission check that could
// be misconfigured. "Teacher cannot delete students" is enforced by the
// route table itself, not by a runtime if-statement.
export default router;
