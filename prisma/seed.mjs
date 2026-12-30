import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../lib/server/security.mjs";

const prisma = new PrismaClient();

const seedPassword = process.env.SEED_PASSWORD;
if (!seedPassword && process.env.NODE_ENV === "production") {
  throw new Error("SEED_PASSWORD is required when seeding production");
}
const password = seedPassword || "PeopleOpsDemo123!";
if (!seedPassword) {
  console.warn("SEED_PASSWORD not set; using the documented local demo password. Change it before any real deployment.");
}
const passwordHash = await hashPassword(password);

async function seedTenant({ slug, name, plan, currency, scale }) {
  const tenant = await prisma.tenant.upsert({
    where: { slug },
    update: { name, plan, currency },
    create: { slug, name, plan, currency, timezone: "Africa/Cairo", weekendDays: [5, 6], taxRate: 10, socialRate: 7 },
  });

  const departmentNames = ["Executive", "Engineering", "People", "Product", "Finance", "Sales"];
  const departments = {};
  for (const departmentName of departmentNames) {
    departments[departmentName] = await prisma.department.upsert({
      where: { tenantId_name: { tenantId: tenant.id, name: departmentName } },
      update: {},
      create: { tenantId: tenant.id, name: departmentName, location: "Cairo HQ" },
    });
  }

  const people = [
    ["EMP-001", "Layla", "Hassan", "Chief Executive Officer", "Executive", 9500, "ADMIN", `admin@${slug}.example`],
    ["EMP-002", "Omar", "Adel", "Head of Engineering", "Engineering", 7200, "MANAGER", `manager@${slug}.example`],
    ["EMP-003", "Sara", "Nabil", "Senior Frontend Engineer", "Engineering", 4800, "EMPLOYEE", `employee@${slug}.example`],
    ["EMP-005", "Mona", "Fathy", "People Manager", "People", 5200, "HR_MANAGER", `hr@${slug}.example`],
    ["EMP-009", "Ahmed", "Zaki", "Finance Manager", "Finance", 5400, null, null],
  ];

  const employees = {};
  for (const [code, firstName, lastName, jobTitle, departmentName, salary, role, loginEmail] of people) {
    let user = null;
    if (role && loginEmail) {
      user = await prisma.user.upsert({
        where: { tenantId_email: { tenantId: tenant.id, email: loginEmail } },
        update: { name: `${firstName} ${lastName}`, role, isActive: true },
        create: {
          tenantId: tenant.id,
          email: loginEmail,
          passwordHash,
          name: `${firstName} ${lastName}`,
          role,
        },
      });
    }
    const email = `${firstName}.${lastName}`.toLowerCase() + `@${slug}.example`;
    employees[code] = await prisma.employee.upsert({
      where: { tenantId_employeeCode: { tenantId: tenant.id, employeeCode: code } },
      update: {
        userId: user?.id ?? null,
        departmentId: departments[departmentName].id,
        firstName,
        lastName,
        email,
        jobTitle,
        salary: Math.round(salary * scale),
        allowances: Math.round(salary * scale * 0.12),
      },
      create: {
        tenantId: tenant.id,
        userId: user?.id ?? null,
        departmentId: departments[departmentName].id,
        employeeCode: code,
        firstName,
        lastName,
        email,
        jobTitle,
        location: "Cairo",
        salary: Math.round(salary * scale),
        allowances: Math.round(salary * scale * 0.12),
        leaveBalance: 21,
      },
    });
  }

  await prisma.employee.update({ where: { id: employees["EMP-003"].id }, data: { managerId: employees["EMP-002"].id } });
  await prisma.employee.update({ where: { id: employees["EMP-002"].id }, data: { managerId: employees["EMP-001"].id } });
  await prisma.employee.update({ where: { id: employees["EMP-005"].id }, data: { managerId: employees["EMP-001"].id } });
  await prisma.department.update({ where: { id: departments.Engineering.id }, data: { headId: employees["EMP-002"].id } });
  await prisma.department.update({ where: { id: departments.People.id }, data: { headId: employees["EMP-005"].id } });

  const workDate = new Date();
  workDate.setUTCHours(0, 0, 0, 0);
  await prisma.attendanceRecord.upsert({
    where: { tenantId_employeeId_workDate: { tenantId: tenant.id, employeeId: employees["EMP-003"].id, workDate } },
    update: {},
    create: {
      tenantId: tenant.id,
      employeeId: employees["EMP-003"].id,
      workDate,
      checkIn: new Date(workDate.getTime() + 9 * 60 * 60 * 1000),
      status: "WORKING",
      shiftName: "Day · 09:00–17:00",
    },
  });

  const existingLeave = await prisma.leaveRequest.findFirst({
    where: { tenantId: tenant.id, employeeId: employees["EMP-003"].id, status: "PENDING" },
  });
  if (!existingLeave) {
    const start = new Date(workDate.getTime() + 7 * 24 * 60 * 60 * 1000);
    const end = new Date(workDate.getTime() + 9 * 24 * 60 * 60 * 1000);
    await prisma.leaveRequest.create({
      data: {
        tenantId: tenant.id,
        employeeId: employees["EMP-003"].id,
        type: "Annual",
        startDate: start,
        endDate: end,
        days: 3,
        reason: "Seeded demo request",
      },
    });
  }

  await prisma.auditLog.create({
    data: {
      tenantId: tenant.id,
      action: "tenant.seeded",
      entityType: "Tenant",
      entityId: tenant.id,
      metadata: { slug },
    },
  });

  return tenant;
}

try {
  const novatech = await seedTenant({ slug: "novatech", name: "NovaTech", plan: "Growth", currency: "USD", scale: 1 });
  const medicare = await seedTenant({ slug: "medicare", name: "MediCare Group", plan: "Scale", currency: "EGP", scale: 0.82 });
  console.log(`Seeded tenants: ${novatech.slug}, ${medicare.slug}`);
  console.log("Local logins: admin@novatech.example, hr@novatech.example, manager@novatech.example, employee@novatech.example");
  console.log("Use SEED_PASSWORD as the password (or the documented local demo password if it was not set).");
} finally {
  await prisma.$disconnect();
}
