import { Request, Response, NextFunction } from "express";

// THE CORE DATA-ISOLATION GUARANTEE.
//
// Every PRINCIPAL / TEACHER / STUDENT request carries a schoolId inside its
// signed JWT (set at login — never read from the request body or query
// string, which a client could tamper with). This middleware copies that
// trusted schoolId onto req.schoolId so every downstream service function
// can do `where: { schoolId: req.schoolId, ... }` and nothing else.
//
// SUPER_ADMIN tokens have schoolId = null and are expected to pass an
// explicit :schoolId route param when they need to act on a specific
// school (see modules/school routes) — that's the one place cross-tenant
// access is allowed, and only for that role.
export function attachTenantScope(req: Request, res: Response, next: NextFunction) {
  if (!req.auth) return res.status(401).json({ error: "Not authenticated" });
  if (req.auth.role === "SUPER_ADMIN") {
    return next(); // super admin scopes itself explicitly per-route
  }
  if (!req.auth.schoolId) {
    return res.status(403).json({ error: "Account is not attached to a school" });
  }
  req.schoolId = req.auth.schoolId;
  next();
}

declare global {
  namespace Express {
    interface Request {
      schoolId?: string;
    }
  }
}
