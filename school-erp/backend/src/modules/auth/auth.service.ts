import { prisma } from "../../utils/prisma";
import { hashPassword, verifyPassword } from "../../utils/password";
import {
  signAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} from "../../utils/jwt";
import { slugify } from "../../utils/idGenerator";
import { AppError } from "../../middleware/errorHandler";
import { addDays } from "../../utils/dates";

const REFRESH_TTL_DAYS = 30;

// ── School + Principal self-registration ───────────────────────────────────
// This is the entry point for "a school buys the system": it creates the
// School row (status PENDING_SETUP) and the first PRINCIPAL user together,
// atomically, so we never end up with a school that has no owner.
export async function registerSchool(input: {
  schoolName: string;
  principalName: string;
  principalEmail: string;
  password: string;
}) {
  const baseSlug = slugify(input.schoolName);
  let slug = baseSlug;
  let suffix = 1;
  while (await prisma.school.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${++suffix}`;
  }

  const passwordHash = await hashPassword(input.password);

  const { school, user } = await prisma.$transaction(async (tx) => {
    const school = await tx.school.create({
      data: { name: input.schoolName, slug, principalName: input.principalName },
    });
    const user = await tx.user.create({
      data: {
        schoolId: school.id,
        email: input.principalEmail.toLowerCase(),
        passwordHash,
        role: "PRINCIPAL",
        name: input.principalName,
      },
    });
    await tx.subscription.create({
      data: { schoolId: school.id, plan: "TRIAL", status: "TRIALING" },
    });
    return { school, user };
  });

  const tokens = await issueTokenPair({ sub: user.id, role: "PRINCIPAL", schoolId: school.id });
  return { school, user, ...tokens };
}

// ── Super Admin login (no schoolSlug — accounts aren't tied to a school) ──
export async function loginSuperAdmin(input: { email: string; password: string }) {
  // Postgres treats NULL as distinct in composite unique constraints, so we
  // can't look this up via a unique compound key the way staff login does —
  // a plain findFirst scoped to the role is correct and simple here since
  // there are only ever a handful of Super Admin accounts.
  const user = await prisma.user.findFirst({
    where: { role: "SUPER_ADMIN", email: input.email.toLowerCase() },
  });
  if (!user || !user.isActive) throw new AppError(401, "Invalid login details");

  const ok = await verifyPassword(input.password, user.passwordHash);
  if (!ok) throw new AppError(401, "Invalid login details");

  const tokens = await issueTokenPair({ sub: user.id, role: "SUPER_ADMIN", schoolId: null });
  return { user, ...tokens };
}

// ── Staff login (PRINCIPAL / TEACHER) ──────────────────────────────────────
// Email is unique per-school, not globally, so the client must tell us which
// school via slug (typically derived from the subdomain in production).
export async function loginStaff(input: { schoolSlug: string; email: string; password: string }) {
  const school = await prisma.school.findUnique({ where: { slug: input.schoolSlug } });
  if (!school) throw new AppError(401, "Invalid login details");
  if (school.status === "BLOCKED") throw new AppError(403, "This school account is currently blocked");

  const user = await prisma.user.findUnique({
    where: { schoolId_email: { schoolId: school.id, email: input.email.toLowerCase() } },
  });
  if (!user || !user.isActive) throw new AppError(401, "Invalid login details");

  const ok = await verifyPassword(input.password, user.passwordHash);
  if (!ok) throw new AppError(401, "Invalid login details");

  const tokens = await issueTokenPair({ sub: user.id, role: user.role, schoolId: school.id });
  return { user, school, ...tokens };
}

// ── Student login (registration number + password) ────────────────────────
export async function loginStudent(input: { schoolSlug: string; registrationNo: string; password: string }) {
  const school = await prisma.school.findUnique({ where: { slug: input.schoolSlug } });
  if (!school) throw new AppError(401, "Invalid login details");
  if (school.status === "BLOCKED") throw new AppError(403, "This school account is currently blocked");

  const student = await prisma.student.findUnique({
    where: { schoolId_registrationNo: { schoolId: school.id, registrationNo: input.registrationNo } },
  });
  if (!student || !student.isActive) throw new AppError(401, "Invalid login details");

  const ok = await verifyPassword(input.password, student.passwordHash);
  if (!ok) throw new AppError(401, "Invalid login details");

  const tokens = await issueStudentTokenPair(student.id, school.id);
  return { student, school, ...tokens };
}

// ── Shared token issuance / rotation ───────────────────────────────────────
async function issueTokenPair(payload: { sub: string; role: "SUPER_ADMIN" | "PRINCIPAL" | "TEACHER"; schoolId: string | null }) {
  const accessToken = signAccessToken(payload);
  const refreshToken = generateRefreshToken();
  await prisma.refreshToken.create({
    data: {
      userId: payload.sub,
      tokenHash: hashRefreshToken(refreshToken),
      expiresAt: addDays(new Date(), REFRESH_TTL_DAYS),
    },
  });
  return { accessToken, refreshToken };
}

async function issueStudentTokenPair(studentId: string, schoolId: string) {
  const accessToken = signAccessToken({ sub: studentId, role: "STUDENT", schoolId });
  const refreshToken = generateRefreshToken();
  await prisma.studentRefreshToken.create({
    data: {
      studentId,
      tokenHash: hashRefreshToken(refreshToken),
      expiresAt: addDays(new Date(), REFRESH_TTL_DAYS),
    },
  });
  return { accessToken, refreshToken };
}

// ── Refresh ─────────────────────────────────────────────────────────────
export async function refreshStaffSession(refreshToken: string) {
  const tokenHash = hashRefreshToken(refreshToken);
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash }, include: { user: true } });
  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    throw new AppError(401, "Session expired, please log in again");
  }
  // rotate: revoke old, issue new
  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
  return issueTokenPair({ sub: stored.user.id, role: stored.user.role as any, schoolId: stored.user.schoolId });
}

export async function refreshStudentSession(refreshToken: string) {
  const tokenHash = hashRefreshToken(refreshToken);
  const stored = await prisma.studentRefreshToken.findUnique({ where: { tokenHash }, include: { student: true } });
  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    throw new AppError(401, "Session expired, please log in again");
  }
  await prisma.studentRefreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
  return issueStudentTokenPair(stored.student.id, stored.student.schoolId);
}
