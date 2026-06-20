import { prisma } from "../../utils/prisma";
import { hashPassword } from "../../utils/password";
import { AppError } from "../../middleware/errorHandler";
import crypto from "crypto";

function generateTempPassword(): string {
  return crypto.randomBytes(6).toString("base64url");
}

export async function createTeacher(schoolId: string, input: { name: string; email: string; phone?: string; subject?: string; sectionIds?: string[] }) {
  const existing = await prisma.user.findUnique({
    where: { schoolId_email: { schoolId, email: input.email.toLowerCase() } },
  });
  if (existing) throw new AppError(409, "A staff account with this email already exists at your school");

  const tempPassword = generateTempPassword();
  const passwordHash = await hashPassword(tempPassword);

  const teacher = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { schoolId, email: input.email.toLowerCase(), passwordHash, role: "TEACHER", name: input.name },
    });
    const teacher = await tx.teacher.create({
      data: { schoolId, userId: user.id, phone: input.phone, subject: input.subject },
    });
    if (input.sectionIds?.length) {
      // verify every section belongs to this school before linking
      const validSections = await tx.section.findMany({ where: { id: { in: input.sectionIds }, schoolId } });
      await tx.teacherSection.createMany({
        data: validSections.map((s) => ({ teacherId: teacher.id, sectionId: s.id })),
      });
    }
    return teacher;
  });

  return { teacher, credentials: { email: input.email.toLowerCase(), tempPassword } };
}

export async function listTeachers(schoolId: string) {
  return prisma.teacher.findMany({
    where: { schoolId },
    include: { user: { select: { name: true, email: true, isActive: true } }, sectionLinks: { include: { section: { include: { class: true } } } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function deactivateTeacher(schoolId: string, teacherId: string) {
  const teacher = await prisma.teacher.findFirst({ where: { id: teacherId, schoolId } });
  if (!teacher) throw new AppError(404, "Teacher not found");
  await prisma.user.update({ where: { id: teacher.userId }, data: { isActive: false } });
}
