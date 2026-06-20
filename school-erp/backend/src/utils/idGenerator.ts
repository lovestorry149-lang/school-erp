import { PrismaClient } from "@prisma/client";

// Generates the human-readable Student ID, e.g. ST202601, ST202602...
export async function generateStudentCode(prisma: PrismaClient, schoolId: string): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `ST${year}`;
  const count = await prisma.student.count({
    where: { schoolId, studentCode: { startsWith: prefix } },
  });
  const seq = String(count + 1).padStart(2, "0");
  return `${prefix}${seq}`;
}

// Generates a unique 6-digit registration number (the student login id),
// retrying on collision within the school.
export async function generateRegistrationNo(prisma: PrismaClient, schoolId: string): Promise<string> {
  for (let attempt = 0; attempt < 20; attempt++) {
    const candidate = String(Math.floor(100000 + Math.random() * 900000));
    const exists = await prisma.student.findUnique({
      where: { schoolId_registrationNo: { schoolId, registrationNo: candidate } },
    });
    if (!exists) return candidate;
  }
  throw new Error("Could not generate a unique registration number, please retry");
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}
