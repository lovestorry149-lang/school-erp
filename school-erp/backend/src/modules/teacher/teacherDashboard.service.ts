import { prisma } from "../../utils/prisma";
import { AppError } from "../../middleware/errorHandler";

// Resolves the Teacher row + verifies they're allowed to act on the given
// section (i.e. it's one of their assigned sections at their own school).
async function assertTeacherOwnsSection(schoolId: string, userId: string, sectionId: string) {
  const teacher = await prisma.teacher.findFirst({ where: { userId, schoolId } });
  if (!teacher) throw new AppError(403, "Teacher profile not found");
  const link = await prisma.teacherSection.findFirst({ where: { teacherId: teacher.id, sectionId } });
  if (!link) throw new AppError(403, "You are not assigned to this section");
  return teacher;
}

export async function getAssignedStudents(schoolId: string, userId: string) {
  const teacher = await prisma.teacher.findFirst({
    where: { userId, schoolId },
    include: { sectionLinks: { include: { section: { include: { students: { where: { isActive: true } }, class: true } } } } },
  });
  if (!teacher) throw new AppError(403, "Teacher profile not found");
  return teacher.sectionLinks.map((l) => ({
    sectionId: l.section.id,
    section: l.section.name,
    classId: l.section.classId,
    class: l.section.class.name,
    students: l.section.students,
  }));
}

export async function markAttendance(
  schoolId: string,
  userId: string,
  input: { sectionId: string; date: string; records: { studentId: string; status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED" }[] }
) {
  const teacher = await assertTeacherOwnsSection(schoolId, userId, input.sectionId);
  const date = new Date(input.date);

  // Re-confirm every studentId actually belongs to this section/school —
  // never trust client-submitted ids without a server-side check.
  const validIds = new Set(
    (await prisma.student.findMany({ where: { schoolId, sectionId: input.sectionId }, select: { id: true } })).map((s) => s.id)
  );

  const ops = input.records
    .filter((r) => validIds.has(r.studentId))
    .map((r) =>
      prisma.attendance.upsert({
        where: { studentId_date: { studentId: r.studentId, date } },
        update: { status: r.status, markedByTeacherId: teacher.id },
        create: { schoolId, studentId: r.studentId, date, status: r.status, markedByTeacherId: teacher.id },
      })
    );
  await prisma.$transaction(ops);
  return { savedCount: ops.length };
}

export async function addResult(
  schoolId: string,
  userId: string,
  input: { studentId: string; examName: string; subject: string; marksObtained: number; totalMarks: number; grade?: string; examDate: string }
) {
  const teacher = await prisma.teacher.findFirst({ where: { userId, schoolId } });
  if (!teacher) throw new AppError(403, "Teacher profile not found");

  const student = await prisma.student.findFirst({ where: { id: input.studentId, schoolId } });
  if (!student) throw new AppError(404, "Student not found at your school");

  return prisma.result.create({
    data: {
      schoolId,
      studentId: input.studentId,
      examName: input.examName,
      subject: input.subject,
      marksObtained: input.marksObtained,
      totalMarks: input.totalMarks,
      grade: input.grade,
      examDate: new Date(input.examDate),
      enteredByTeacherId: teacher.id,
    },
  });
}
