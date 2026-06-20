import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as svc from "./studentDashboard.service";

export async function profile(req: Request, res: Response, next: NextFunction) {
  try {
    res.json({ student: await svc.getOwnProfile(req.schoolId!, req.auth!.sub) });
  } catch (err) {
    next(err);
  }
}

export async function attendance(req: Request, res: Response, next: NextFunction) {
  try {
    const { year } = z.object({ year: z.coerce.number().int().optional() }).parse(req.query);
    res.json(await svc.getAttendance(req.schoolId!, req.auth!.sub, year ?? new Date().getFullYear()));
  } catch (err) {
    next(err);
  }
}

export async function results(req: Request, res: Response, next: NextFunction) {
  try {
    res.json({ results: await svc.getResults(req.schoolId!, req.auth!.sub) });
  } catch (err) {
    next(err);
  }
}

export async function fees(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await svc.getFees(req.schoolId!, req.auth!.sub));
  } catch (err) {
    next(err);
  }
}

export async function publicProfile(req: Request, res: Response, next: NextFunction) {
  try {
    res.json({ student: await svc.getPublicProfile(req.params.slug) });
  } catch (err) {
    next(err);
  }
}
