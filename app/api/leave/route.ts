import { requireUser, writeAudit } from "@/lib/server/auth";
import { prisma } from "@/lib/server/db";
import { ApiError, apiError, json, optionalString, pagination, parseDate, readJson } from "@/lib/server/http";
import { tenantWhere } from "@/lib/server/security.mjs";

export const dynamic = "force-dynamic";

function workingDays(start: Date, end: Date, weekendDays: number[]) {
  let days = 0;
  const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
  const last = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()));
  while (cursor <= last) {
    if (!weekendDays.includes(cursor.getUTCDay())) days += 1;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

const include = {
  employee: { select: { id: true, firstName: true, lastName: true, jobTitle: true, managerId: true } },
  approver: { select: { id: true, firstName: true, lastName: true } },
} as const;

export async function GET(request: Request) {
  try {
    const user = await requireUser("leave:read");
    const { page, pageSize, skip, take, searchParams } = pagination(request);
    const status = searchParams.get("status")?.trim();
    const scope: Record<string, any> =
      user.role === "ADMIN" || user.role === "HR_MANAGER"
        ? {}
        : user.role === "MANAGER" && user.employee
          ? { OR: [{ employeeId: user.employee.id }, { employee: { managerId: user.employee.id } }] }
          : { employeeId: user.employee?.id ?? "__no_employee__" };
    const where = tenantWhere(user.tenantId, { ...scope, ...(status ? { status } : {}) });
    const [items, total] = await Promise.all([
      prisma.leaveRequest.findMany({ where, include, orderBy: { startDate: "desc" }, skip, take }),
      prisma.leaveRequest.count({ where }),
    ]);
    return json({ items, page, pageSize, total });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser("leave:write");
    const body = await readJson(request);
    const requestedEmployeeId = optionalString(body, "employeeId", 80);
    const employeeId =
      (user.role === "ADMIN" || user.role === "HR_MANAGER") && requestedEmployeeId
        ? requestedEmployeeId
        : user.employee?.id;
    if (!employeeId) throw new ApiError(400, "Authenticated user is not linked to an employee record");

    const employee = await prisma.employee.findFirst({ where: tenantWhere(user.tenantId, { id: employeeId }) });
    if (!employee) throw new ApiError(404, "Employee not found in this tenant");

    const startDate = parseDate(body.startDate, "startDate");
    const endDate = parseDate(body.endDate, "endDate");
    if (endDate < startDate) throw new ApiError(400, "endDate must be on or after startDate");
    const days = workingDays(startDate, endDate, user.tenant.weekendDays);
    if (days <= 0) throw new ApiError(400, "Leave range contains no working days");

    const leave = await prisma.$transaction(async (tx) => {
      const created = await tx.leaveRequest.create({
        data: {
          tenantId: user.tenantId,
          employeeId,
          type: optionalString(body, "type", 60) ?? "Annual",
          startDate,
          endDate,
          days,
          reason: optionalString(body, "reason", 500),
        },
        include,
      });
      await writeAudit(user, "leave.created", "LeaveRequest", created.id, { employeeId, days }, tx);
      return created;
    });
    return json({ leave }, 201);
  } catch (error) {
    return apiError(error);
  }
}
