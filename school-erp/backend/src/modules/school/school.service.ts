import { prisma } from "../../utils/prisma";
import { AppError } from "../../middleware/errorHandler";

// Completes the first-time setup wizard the Principal sees on first login.
// Flips the school from PENDING_SETUP -> ACTIVE.
export async function completeSchoolSetup(
  schoolId: string,
  input: { logoUrl?: string; address?: string; phone?: string; email?: string }
) {
  const school = await prisma.school.findUnique({ where: { id: schoolId } });
  if (!school) throw new AppError(404, "School not found");

  return prisma.school.update({
    where: { id: schoolId },
    data: {
      ...input,
      status: "ACTIVE",
      setupCompletedAt: school.setupCompletedAt ?? new Date(),
    },
  });
}

export async function getSchoolProfile(schoolId: string) {
  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    include: { subscription: true },
  });
  if (!school) throw new AppError(404, "School not found");
  return school;
}

// ── Super Admin operations (cross-tenant by design) ────────────────────────
export async function listAllSchools() {
  return prisma.school.findMany({
    include: { subscription: true, _count: { select: { students: true, teachers: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function setSchoolBlocked(schoolId: string, blocked: boolean) {
  return prisma.school.update({
    where: { id: schoolId },
    data: { status: blocked ? "BLOCKED" : "ACTIVE" },
  });
}
