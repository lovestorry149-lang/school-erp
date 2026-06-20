// Seeds: one Super Admin (platform owner) + one demo school with a
// principal, a teacher, a class/section, and three students — enough to
// log in to every panel immediately after `npm run prisma:seed`.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import "dotenv/config";

const prisma = new PrismaClient();

async function main() {
  const superAdminEmail = process.env.SUPER_ADMIN_EMAIL ?? "owner@platform.com";
  const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD ?? "ChangeThisPassword123!";

  await prisma.user.upsert({
    where: { schoolId_email: { schoolId: null as unknown as string, email: superAdminEmail } },
    update: {},
    create: {
      email: superAdminEmail,
      passwordHash: await bcrypt.hash(superAdminPassword, 12),
      role: "SUPER_ADMIN",
      name: "Platform Owner",
      schoolId: null,
    },
  }).catch(async () => {
    // Postgres treats NULL as distinct in unique constraints, so upsert-by-key
    // doesn't work cleanly for schoolId: null rows — fall back to find-or-create.
    const existing = await prisma.user.findFirst({ where: { role: "SUPER_ADMIN", email: superAdminEmail } });
    if (!existing) {
      await prisma.user.create({
        data: {
          email: superAdminEmail,
          passwordHash: await bcrypt.hash(superAdminPassword, 12),
          role: "SUPER_ADMIN",
          name: "Platform Owner",
          schoolId: null,
        },
      });
    }
  });

  const school = await prisma.school.upsert({
    where: { slug: "demo-public-school" },
    update: {},
    create: {
      name: "Demo Public School",
      slug: "demo-public-school",
      address: "12 Greenview Road",
      phone: "+1 555-0100",
      email: "info@demoschool.example",
      principalName: "Asha Rahman",
      status: "ACTIVE",
      setupCompletedAt: new Date(),
      subscription: { create: { plan: "STANDARD", status: "ACTIVE" } },
    },
  });

  const principal = await prisma.user.upsert({
    where: { schoolId_email: { schoolId: school.id, email: "principal@demoschool.example" } },
    update: {},
    create: {
      schoolId: school.id,
      email: "principal@demoschool.example",
      passwordHash: await bcrypt.hash("Principal123!", 12),
      role: "PRINCIPAL",
      name: "Asha Rahman",
    },
  });

  const cls = await prisma.class.upsert({
    where: { schoolId_name: { schoolId: school.id, name: "Class 8" } },
    update: {},
    create: { schoolId: school.id, name: "Class 8" },
  });
  const section = await prisma.section.upsert({
    where: { classId_name: { classId: cls.id, name: "A" } },
    update: {},
    create: { schoolId: school.id, classId: cls.id, name: "A" },
  });

  const teacherUser = await prisma.user.upsert({
    where: { schoolId_email: { schoolId: school.id, email: "teacher@demoschool.example" } },
    update: {},
    create: {
      schoolId: school.id,
      email: "teacher@demoschool.example",
      passwordHash: await bcrypt.hash("Teacher123!", 12),
      role: "TEACHER",
      name: "Imran Hossain",
    },
  });
  const teacher = await prisma.teacher.upsert({
    where: { userId: teacherUser.id },
    update: {},
    create: { schoolId: school.id, userId: teacherUser.id, subject: "Mathematics" },
  });
  await prisma.teacherSection.upsert({
    where: { teacherId_sectionId: { teacherId: teacher.id, sectionId: section.id } },
    update: {},
    create: { teacherId: teacher.id, sectionId: section.id },
  });

  for (const [name, reg] of [["Nabila Karim", "100001"], ["Tanvir Ahmed", "100002"], ["Sadia Islam", "100003"]] as const) {
    await prisma.student.upsert({
      where: { schoolId_registrationNo: { schoolId: school.id, registrationNo: reg } },
      update: {},
      create: {
        schoolId: school.id,
        classId: cls.id,
        sectionId: section.id,
        name,
        registrationNo: reg,
        studentCode: `ST2026${reg.slice(-2)}`,
        passwordHash: await bcrypt.hash("Student123!", 12),
        publicSlug: `${name.toLowerCase().replace(/\s+/g, "-")}-${reg}`,
      },
    });
  }

  console.log("Seed complete.");
  console.log("Super Admin  ->", superAdminEmail, "/", superAdminPassword);
  console.log("Principal    -> school: demo-public-school, email: principal@demoschool.example / Principal123!");
  console.log("Teacher      -> school: demo-public-school, email: teacher@demoschool.example / Teacher123!");
  console.log("Student      -> school: demo-public-school, reg: 100001 / Student123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
