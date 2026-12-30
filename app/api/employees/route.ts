import { requireUser, writeAudit } from "@/lib/server/auth";
import { prisma } from "@/lib/server/db";
import { employeeScope, sanitizeEmployee } from "@/lib/server/employees";
import { ApiError, apiError, json, optionalNumber, optionalString, pagination, readJson, requiredString } from "@/lib/server/http";
import { tenantWhere } from "@/lib/server/security.mjs";

export const dynamic = "force-dynamic";

const include = {
  department: { select: { id: true, name: true, location: true } },
  manager: { select: { id: true, firstName: true, lastName: true, jobTitle: true } },
} as const;

export async function GET(request: Request) {
  try {
    const user = await requireUser("employees:read");
    const { page, pageSize, skip, take, searchParams } = pagination(request);
    const search = searchParams.get("search")?.trim();
    const status = searchParams.get("status")?.trim();
    const where: Record<string, any> = tenantWhere(user.tenantId, {
      ...employeeScope(user),
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { firstName: { contains: search, mode: "insensitive" } },
              { lastName: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { jobTitle: { contains: search, mode: "insensitive" } },
              { employeeCode: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    });
    // employeeScope uses OR for managers; combine it safely with search OR.
    if (user.role === "MANAGER" && search) {
      const scope = employeeScope(user);
      delete where.OR;
      where.AND = [scope, { OR: [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { jobTitle: { contains: search, mode: "insensitive" } },
      ] }];
    }

    const [items, total] = await Promise.all([
      prisma.employee.findMany({ where, include, orderBy: [{ lastName: "asc" }, { firstName: "asc" }], skip, take }),
      prisma.employee.count({ where }),
    ]);
    return json({ items: items.map((item) => sanitizeEmployee(item, user)), page, pageSize, total });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser("employees:write");
    const body = await readJson(request);
    const departmentId = optionalString(body, "departmentId", 80);
    const managerId = optionalString(body, "managerId", 80);

    if (departmentId) {
      const department = await prisma.department.findFirst({ where: tenantWhere(user.tenantId, { id: departmentId }) });
      if (!department) throw new ApiError(400, "Department does not belong to this tenant");
    }
    if (managerId) {
      const manager = await prisma.employee.findFirst({ where: tenantWhere(user.tenantId, { id: managerId }) });
      if (!manager) throw new ApiError(400, "Manager does not belong to this tenant");
    }

    const employee = await prisma.$transaction(async (tx) => {
      const created = await tx.employee.create({
        data: {
          tenantId: user.tenantId,
          departmentId,
          managerId,
          employeeCode: requiredString(body, "employeeCode", 40),
          firstName: requiredString(body, "firstName", 80),
          lastName: requiredString(body, "lastName", 80),
          email: requiredString(body, "email", 200).toLowerCase(),
          phone: optionalString(body, "phone", 50),
          jobTitle: requiredString(body, "jobTitle", 120),
          employmentType: optionalString(body, "employmentType", 60) ?? "Full-time",
          location: optionalString(body, "location", 120),
          salary: optionalNumber(body, "salary") ?? 0,
          allowances: optionalNumber(body, "allowances") ?? 0,
          leaveBalance: optionalNumber(body, "leaveBalance") ?? 21,
        },
        include,
      });
      await writeAudit(user, "employee.created", "Employee", created.id, { employeeCode: created.employeeCode }, tx);
      return created;
    });
    return json({ employee: sanitizeEmployee(employee, user) }, 201);
  } catch (error) {
    return apiError(error);
  }
}
