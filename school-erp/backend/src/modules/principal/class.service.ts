import { prisma } from "../../utils/prisma";
import { AppError } from "../../middleware/errorHandler";

export async function listClasses(schoolId: string) {
  return prisma.class.findMany({
    where: { schoolId },
    include: { sections: { include: { _count: { select: { students: true } } } } },
    orderBy: { name: "asc" },
  });
}

export async function createClass(schoolId: string, name: string) {
  const exists = await prisma.class.findUnique({ where: { schoolId_name: { schoolId, name } } });
  if (exists) throw new AppError(409, "A class with this name already exists");
  return prisma.class.create({ data: { schoolId, name } });
}

export async function createSection(schoolId: string, classId: string, name: string) {
  const cls = await prisma.class.findFirst({ where: { id: classId, schoolId } });
  if (!cls) throw new AppError(404, "Class not found");
  const exists = await prisma.section.findUnique({ where: { classId_name: { classId, name } } });
  if (exists) throw new AppError(409, "A section with this name already exists in this class");
  return prisma.section.create({ data: { schoolId, classId, name } });
}
