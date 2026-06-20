import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as schoolService from "./school.service";

const setupSchema = z.object({
  logoUrl: z.string().url().optional(),
  address: z.string().min(3).optional(),
  phone: z.string().min(5).optional(),
  email: z.string().email().optional(),
});

export async function setup(req: Request, res: Response, next: NextFunction) {
  try {
    const input = setupSchema.parse(req.body);
    const school = await schoolService.completeSchoolSetup(req.schoolId!, input);
    res.json({ message: "School setup complete", school });
  } catch (err) {
    next(err);
  }
}

export async function getProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const school = await schoolService.getSchoolProfile(req.schoolId!);
    res.json({ school });
  } catch (err) {
    next(err);
  }
}

export async function listAll(_req: Request, res: Response, next: NextFunction) {
  try {
    const schools = await schoolService.listAllSchools();
    res.json({ schools });
  } catch (err) {
    next(err);
  }
}

export async function block(req: Request, res: Response, next: NextFunction) {
  try {
    const school = await schoolService.setSchoolBlocked(req.params.schoolId, true);
    res.json({ message: "School blocked", school });
  } catch (err) {
    next(err);
  }
}

export async function unblock(req: Request, res: Response, next: NextFunction) {
  try {
    const school = await schoolService.setSchoolBlocked(req.params.schoolId, false);
    res.json({ message: "School unblocked", school });
  } catch (err) {
    next(err);
  }
}
