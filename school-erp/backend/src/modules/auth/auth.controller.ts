import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as authService from "./auth.service";

const registerSchoolSchema = z.object({
  schoolName: z.string().min(2),
  principalName: z.string().min(2),
  principalEmail: z.string().email(),
  password: z.string().min(8),
});

export async function registerSchool(req: Request, res: Response, next: NextFunction) {
  try {
    const input = registerSchoolSchema.parse(req.body);
    const result = await authService.registerSchool(input);
    res.status(201).json({
      message: "School created. Complete your school profile to finish setup.",
      school: { id: result.school.id, name: result.school.name, slug: result.school.slug, status: result.school.status },
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
  } catch (err) {
    next(err);
  }
}

const superAdminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function superAdminLogin(req: Request, res: Response, next: NextFunction) {
  try {
    const input = superAdminLoginSchema.parse(req.body);
    const result = await authService.loginSuperAdmin(input);
    res.json({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      user: { id: result.user.id, name: result.user.name, role: result.user.role, email: result.user.email },
    });
  } catch (err) {
    next(err);
  }
}

const staffLoginSchema = z.object({
  schoolSlug: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(1),
});

export async function staffLogin(req: Request, res: Response, next: NextFunction) {
  try {
    const input = staffLoginSchema.parse(req.body);
    const result = await authService.loginStaff(input);
    res.json({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      user: { id: result.user.id, name: result.user.name, role: result.user.role, email: result.user.email },
      school: { id: result.school.id, name: result.school.name, slug: result.school.slug, status: result.school.status },
    });
  } catch (err) {
    next(err);
  }
}

const studentLoginSchema = z.object({
  schoolSlug: z.string().min(1),
  registrationNo: z.string().length(6),
  password: z.string().min(1),
});

export async function studentLogin(req: Request, res: Response, next: NextFunction) {
  try {
    const input = studentLoginSchema.parse(req.body);
    const result = await authService.loginStudent(input);
    res.json({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      student: { id: result.student.id, name: result.student.name, studentCode: result.student.studentCode },
    });
  } catch (err) {
    next(err);
  }
}

const refreshSchema = z.object({ refreshToken: z.string().min(10) });

export async function refreshStaff(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);
    const tokens = await authService.refreshStaffSession(refreshToken);
    res.json(tokens);
  } catch (err) {
    next(err);
  }
}

export async function refreshStudent(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);
    const tokens = await authService.refreshStudentSession(refreshToken);
    res.json(tokens);
  } catch (err) {
    next(err);
  }
}
