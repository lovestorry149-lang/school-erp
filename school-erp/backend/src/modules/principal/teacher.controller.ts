import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as teacherService from "./teacher.service";

const createSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  subject: z.string().optional(),
  sectionIds: z.array(z.string()).optional(),
});

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const input = createSchema.parse(req.body);
    const { teacher, credentials } = await teacherService.createTeacher(req.schoolId!, input);
    res.status(201).json({
      message: "Teacher account created. Share these login details once.",
      teacher,
      credentials,
    });
  } catch (err) {
    next(err);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json({ teachers: await teacherService.listTeachers(req.schoolId!) });
  } catch (err) {
    next(err);
  }
}

export async function deactivate(req: Request, res: Response, next: NextFunction) {
  try {
    await teacherService.deactivateTeacher(req.schoolId!, req.params.teacherId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
