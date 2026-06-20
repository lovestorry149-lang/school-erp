import { Request, Response, NextFunction } from "express";
import type { Role } from "@prisma/client";

// Restricts a route to one or more roles. Always runs AFTER requireAuth.
// Usage: router.post("/students", requireAuth, requireRole("PRINCIPAL"), handler)
export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.auth) return res.status(401).json({ error: "Not authenticated" });
    if (!roles.includes(req.auth.role)) {
      return res.status(403).json({ error: "You do not have permission to do this" });
    }
    next();
  };
}
