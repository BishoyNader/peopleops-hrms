import { requireUser, writeAudit } from "@/lib/server/auth";
import { prisma } from "@/lib/server/db";
import { employeeScope, sanitizeEmployee } from "@/lib/server/employees";
import { ApiError, apiError, json, optionalNumber, optionalString, readJson } from "@/lib/server/http";
import { tenantWhere } from "@/lib/server/security.mjs";

export const dynamic = "force-dynamic";

const include = {
  department: { select: { id: true, name: true, location: true } },
  manager: { select: { id: true, firstName: true, lastName: true, jobTitle: true } },
} as const;

async function findScopedEmployee(user: Awaited<ReturnType<typeof requireUser>>, id: string) {
  const employee = await prisma.employee.findFirst({
    where: tenantWhere(user.tenantId, { id, ...employeeScope(user) }),
    include,
  });
  if (!employee) throw new ApiError(404, "Employee not found");
  return employee;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser("employees:read");
    const { id } = await params;
    return json({ employee: sanitizeEmployee(await findScopedEmployee(user, id), user) });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser("employees:write");
    const { id } = await params;
    const existing = await prisma.employee.findFirst({ where: tenantWhere(user.tenantId, { id }) });
    if (!existing) throw new ApiError(404, "Employee not found");
    const body = await readJson(request);

    const departmentId = body.departmentId === null ? null : optionalString(body, "departmentId", 80);
    const managerId = body.managerId === null ? null : optionalString(body, "managerId", 80);
    if (departmentId && !(await prisma.department.findFirst({ where: tenantWhere(user.tenantId, { id: departmentId }) }))) {
      throw new ApiError(400, "Department does not belong to this tenant");
    }
    if (managerId) {
      if (managerId === id) throw new ApiError(400, "Employee cannot manage themselves");
      if (!(await prisma.employee.findFirst({ where: tenantWhere(user.tenantId, { id: managerId }) }))) {
        throw new ApiError(400, "Manager does not belong to this tenant");
      }
    }

    const status = optionalString(body, "status", 30);
    if (status && !["ACTIVE", "PROBATION", "ON_LEAVE", "TERMINATED"].includes(status)) {
      throw new ApiError(400, "Invalid employee status");
    }

    const employee = await prisma.$transaction(async (tx) => {
      const updated = await tx.employee.update({
        where: { id },
        data: {
          ...(departmentId !== undefined ? { departmentId } : {}),
          ...(managerId !== undefined ? { managerId } : {}),
          ...(optionalString(body, "firstName", 80) ? { firstName: optionalString(body, "firstName", 80) } : {}),
          ...(optionalString(body, "lastName", 80) ? { lastName: optionalString(body, "lastName", 80) } : {}),
          ...(optionalString(body, "email", 200) ? { email: optionalString(body, "email", 200)!.toLowerCase() } : {}),
          ...(body.phone !== undefined ? { phone: optionalString(body, "phone", 50) ?? null } : {}),
          ...(optionalString(body, "jobTitle", 120) ? { jobTitle: optionalString(body, "jobTitle", 120) } : {}),
          ...(optionalString(body, "employmentType", 60) ? { employmentType: optionalString(body, "employmentType", 60) } : {}),
          ...(body.location !== undefined ? { location: optionalString(body, "location", 120) ?? null } : {}),
          ...(optionalNumber(body, "salary") !== undefined ? { salary: optionalNumber(body, "salary") } : {}),
          ...(optionalNumber(body, "allowances") !== undefined ? { allowances: optionalNumber(body, "allowances") } : {}),
          ...(optionalNumber(body, "leaveBalance") !== undefined ? { leaveBalance: optionalNumber(body, "leaveBalance") } : {}),
          ...(status ? { status: status as any, terminationDate: status === "TERMINATED" ? new Date() : null } : {}),
        },
        include,
      });
      await writeAudit(user, "employee.updated", "Employee", id, { fields: Object.keys(body) }, tx);
      return updated;
    });
    return json({ employee: sanitizeEmployee(employee, user) });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser("employees:write");
    const { id } = await params;
    const existing = await prisma.employee.findFirst({ where: tenantWhere(user.tenantId, { id }) });
    if (!existing) throw new ApiError(404, "Employee not found");

    // Soft delete preserves payroll/audit history.
    const employee = await prisma.$transaction(async (tx) => {
      const updated = await tx.employee.update({
        where: { id },
        data: { status: "TERMINATED", terminationDate: new Date() },
        include,
      });
      await writeAudit(user, "employee.terminated", "Employee", id, undefined, tx);
      return updated;
    });
    return json({ employee: sanitizeEmployee(employee, user) });
  } catch (error) {
    return apiError(error);
  }
}
