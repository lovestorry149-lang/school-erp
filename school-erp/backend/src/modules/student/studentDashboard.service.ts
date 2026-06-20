import { prisma } from "../../utils/prisma";
import { AppError } from "../../middleware/errorHandler";
import { startOfMonth, endOfMonth } from "../../utils/dates";

export async function getOwnProfile(schoolId: string, studentId: string) {
  const student = await prisma.student.findFirst({
    where: { id: studentId, schoolId },
    include: { class: true, section: true, school: { select: { name: true, logoUrl: true } } },
  });
  if (!student) throw new AppError(404, "Student not found");
  return student;
}

export async function getAttendance(schoolId: string, studentId: string, year: number) {
  const records = await prisma.attendance.findMany({
    where: { schoolId, studentId, date: { gte: new Date(`${year}-01-01`), lte: new Date(`${year}-12-31`) } },
    orderBy: { date: "asc" },
  });

  // Build a 12-bucket monthly summary for the chart, regardless of which
  // months actually have records, so the frontend can render a stable axis.
  const monthly = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, present: 0, absent: 0, late: 0, excused: 0 }));
  for (const r of records) {
    const bucket = monthly[r.date.getMonth()];
    if (r.status === "PRESENT") bucket.present++;
    else if (r.status === "ABSENT") bucket.absent++;
    else if (r.status === "LATE") bucket.late++;
    else bucket.excused++;
  }

  const totalMarked = records.length;
  const totalPresent = records.filter((r) => r.status === "PRESENT" || r.status === "LATE").length;
  const presentPercentage = totalMarked ? Math.round((totalPresent / totalMarked) * 1000) / 10 : 0;
  const absentPercentage = totalMarked ? Math.round(((totalMarked - totalPresent) / totalMarked) * 1000) / 10 : 0;

  return { year, monthly, totalMarked, presentPercentage, absentPercentage };
}

export async function getResults(schoolId: string, studentId: string) {
  return prisma.result.findMany({
    where: { schoolId, studentId },
    orderBy: { examDate: "desc" },
  });
}

export async function getFees(schoolId: string, studentId: string) {
  const fees = await prisma.fee.findMany({ where: { schoolId, studentId }, orderBy: { dueDate: "desc" } });
  const summary = {
    totalDue: fees.filter((f) => f.status !== "PAID").reduce((sum, f) => sum + f.amount, 0),
    totalPaid: fees.filter((f) => f.status === "PAID").reduce((sum, f) => sum + f.amount, 0),
  };
  return { fees, summary };
}

// Public, unauthenticated profile for the shareable /student/[slug] link.
// SECURITY NOTE: deliberately exposes only non-sensitive fields — no
// guardian phone, address, or fee/result data. The slug itself acts as a
// long random-ish capability token; for production, also consider letting
// the principal/student revoke or regenerate it.
export async function getPublicProfile(slug: string) {
  const student = await prisma.student.findUnique({
    where: { publicSlug: slug },
    select: {
      name: true,
      photoUrl: true,
      studentCode: true,
      roll: true,
      class: { select: { name: true } },
      section: { select: { name: true } },
      school: { select: { name: true, logoUrl: true } },
    },
  });
  if (!student) throw new AppError(404, "Profile not found");
  return student;
}
