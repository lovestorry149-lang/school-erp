import { PrismaClient } from "@prisma/client";

// Single shared Prisma instance (avoids exhausting DB connections in dev
// hot-reload). Every query elsewhere MUST include a schoolId filter for
// tenant-scoped tables — see middleware/tenant.middleware.ts for how that
// scope is attached to each request.
export const prisma = new PrismaClient();
