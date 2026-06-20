import { prisma } from "../../utils/prisma";
import { hashPassword } from "../../utils/password";
import { generateStudentCode, generateRegistrationNo, slugify } from "../../utils/idGenerator";
import { AppError } from "../../middleware/errorHandler";
import crypto from "crypto";

export interface CreateStudentInput {
  name: string;
  classId: string;
  sectionId: string;
  photoUrl?: string;
  dateOfBirth?: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  guardianName?: string;
  guardianPhone?: string;
  guardianRelation?: string;
  address?: string;
  roll?: number;
}

// Generates a temporary password, returns it ONCE in plaintext (in the API
// response) so the principal can hand it to the student/guardian — it is
// never stored or logged anywhere after hashing.
function generateTempPassword(): string {
  return crypto.randomBytes(6).toString("base64url"); // ~8 char readable password
}

export async function createStudent(schoolId: string, input: CreateStudentInput) {
  // Defense in depth: confirm the class/section actually belong to this
  // school before attaching a student to them — never trust client-sent IDs.
  const section = await prisma.section.findFirst({
    where: { id: input.sectionId, schoolId, classId: input.classId },
  });
  if (!section) throw new AppError(400, "Invalid class/section for this school");

  const studentCode = await generateStudentCode(prisma, schoolId);
  const registrationNo = await generateRegistrationNo(prisma, schoolId);
  const tempPassword = generateTempPassword();
  const passwordHash = await hashPassword(tempPassword);

  let publicSlug = `${slugify(input.name)}-${studentCode.toLowerCase()}`;
  // extremely unlikely collision, but guard anyway since publicSlug is globally unique
  while (await prisma.student.findUnique({ where: { publicSlug } })) {
    publicSlug = `${publicSlug}-${crypto.randomBytes(2).toString("hex")}`;
  }

  const student = await prisma.student.create({
    data: {
      schoolId,
      classId: input.classId,
      sectionId: input.sectionId,
      name: input.name,
      photoUrl: input.photoUrl,
      dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined,
      gender: input.gender,
      guardianName: input.guardianName,
      guardianPhone: input.guardianPhone,
      guardianRelation: input.guardianRelation,
      address: input.address,
      roll: input.roll,
      studentCode,
      registrationNo,
      passwordHash,
      publicSlug,
    },
  });

  return { student, credentials: { registrationNo, tempPassword } };
}

export interface ListStudentsFilters {
  classId?: string;
  sectionId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export async function listStudents(schoolId: string, filters: ListStudentsFilters) {
  const page = filters.page ?? 1;
  const pageSize = Math.min(filters.pageSize ?? 25, 100);

  const where = {
    schoolId,
    ...(filters.classId ? { classId: filters.classId } : {}),
    ...(filters.sectionId ? { sectionId: filters.sectionId } : {}),
    ...(filters.search
      ? {
          OR: [
            { name: { contains: filters.search, mode: "insensitive" as const } },
            { studentCode: { contains: filters.search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [students, total] = await Promise.all([
    prisma.student.findMany({
      where,
      include: { class: true, section: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.student.count({ where }),
  ]);

  return { students, total, page, pageSize };
}

export async function getStudent(schoolId: string, studentId: string) {
  const student = await prisma.student.findFirst({
    where: { id: studentId, schoolId }, // schoolId check = the isolation guarantee
    include: { class: true, section: true },
  });
  if (!student) throw new AppError(404, "Student not found");
  return student;
}

export async function updateStudent(schoolId: string, studentId: string, input: Partial<CreateStudentInput>) {
  await getStudent(schoolId, studentId); // 404s if it's not this school's student
  return prisma.student.update({
    where: { id: studentId },
    data: {
      ...input,
      dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined,
    },
  });
}

export async function deleteStudent(schoolId: string, studentId: string) {
  await getStudent(schoolId, studentId);
  await prisma.student.update({ where: { id: studentId }, data: { isActive: false } }); // soft delete
}
