import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as studentService from "./student.service";

const createSchema = z.object({
  name: z.string().min(2),
  classId: z.string().min(1),
  sectionId: z.string().min(1),
  photoUrl: z.string().url().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional(),
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
  guardianRelation: z.string().optional(),
  address: z.string().optional(),
  roll: z.number().int().positive().optional(),
});

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const input = createSchema.parse(req.body);
    const { student, credentials } = await studentService.createStudent(req.schoolId!, input);
    res.status(201).json({
      message: "Student created. Share these login details with the student/guardian once — they are not shown again.",
      student,
      credentials, // { registrationNo, tempPassword } — show once in the UI, then discard
    });
  } catch (err) {
    next(err);
  }
}

const listQuerySchema = z.object({
  classId: z.string().optional(),
  sectionId: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().optional(),
});

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const filters = listQuerySchema.parse(req.query);
    const result = await studentService.listStudents(req.schoolId!, filters);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction) {
  try {
    const student = await studentService.getStudent(req.schoolId!, req.params.studentId);
    res.json({ student });
  } catch (err) {
    next(err);
  }
}

const updateSchema = createSchema.partial();

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const input = updateSchema.parse(req.body);
    const student = await studentService.updateStudent(req.schoolId!, req.params.studentId, input);
    res.json({ student });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await studentService.deleteStudent(req.schoolId!, req.params.studentId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
