import { requireUser, writeAudit } from "@/lib/server/auth";
import { prisma } from "@/lib/server/db";
import { ApiError, apiError, json, optionalString, pagination, parseDate, readJson } from "@/lib/server/http";
import { tenantWhere } from "@/lib/server/security.mjs";

export const dynamic = "force-dynamic";

const include = {
  employee: { select: { id: true, firstName: true, lastName: true, jobTitle: true, managerId: true } },
} as const;

function dateOnly(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export async function GET(request: Request) {
  try {
    const user = await requireUser("attendance:read");
    const { page, pageSize, skip, take, searchParams } = pagination(request);
    const from = searchParams.get("from") ? dateOnly(parseDate(searchParams.get("from"), "from")) : undefined;
    const to = searchParams.get("to") ? dateOnly(parseDate(searchParams.get("to"), "to")) : undefined;
    const scope: Record<string, any> =
      user.role === "ADMIN" || user.role === "HR_MANAGER"
        ? {}
        : user.role === "MANAGER" && user.employee
          ? { OR: [{ employeeId: user.employee.id }, { employee: { managerId: user.employee.id } }] }
          : { employeeId: user.employee?.id ?? "__no_employee__" };
    const where = tenantWhere(user.tenantId, {
      ...scope,
      ...(from || to ? { workDate: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } } : {}),
    });
    const [items, total] = await Promise.all([
      prisma.attendanceRecord.findMany({ where, include, orderBy: [{ workDate: "desc" }, { checkIn: "asc" }], skip, take }),
      prisma.attendanceRecord.count({ where }),
    ]);
    return json({
      items: items.map((item) => ({
        ...item,
        hours: item.checkIn && item.checkOut ? Math.round(((item.checkOut.getTime() - item.checkIn.getTime()) / 3600000) * 100) / 100 : null,
      })),
      page,
      pageSize,
      total,
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser("attendance:write");
    const body = await readJson(request);
    const requestedEmployeeId = optionalString(body, "employeeId", 80);
    const employeeId =
      (user.role === "ADMIN" || user.role === "HR_MANAGER") && requestedEmployeeId
        ? requestedEmployeeId
        : user.employee?.id;
    if (!employeeId) throw new ApiError(400, "Authenticated user is not linked to an employee record");

    const employee = await prisma.employee.findFirst({ where: tenantWhere(user.tenantId, { id: employeeId }) });
    if (!employee) throw new ApiError(404, "Employee not found in this tenant");

    const workDate = dateOnly(body.workDate ? parseDate(body.workDate, "workDate") : new Date());
    const checkIn = body.checkIn ? parseDate(body.checkIn, "checkIn") : undefined;
    const checkOut = body.checkOut ? parseDate(body.checkOut, "checkOut") : undefined;
    if (checkIn && checkOut && checkOut < checkIn) throw new ApiError(400, "checkOut must be after checkIn");
    const status = optionalString(body, "status", 30) ?? (checkOut ? "PRESENT" : "WORKING");
    if (!["PRESENT", "LATE", "ABSENT", "WORKING", "ON_LEAVE"].includes(status)) throw new ApiError(400, "Invalid attendance status");

    const record = await prisma.$transaction(async (tx) => {
      const saved = await tx.attendanceRecord.upsert({
        where: { tenantId_employeeId_workDate: { tenantId: user.tenantId, employeeId, workDate } },
        create: {
          tenantId: user.tenantId,
          employeeId,
          workDate,
          checkIn,
          checkOut,
          status: status as any,
          shiftName: optionalString(body, "shiftName", 80),
          notes: optionalString(body, "notes", 500),
        },
        update: {
          ...(checkIn ? { checkIn } : {}),
          ...(checkOut ? { checkOut } : {}),
          status: status as any,
          ...(body.shiftName !== undefined ? { shiftName: optionalString(body, "shiftName", 80) ?? null } : {}),
          ...(body.notes !== undefined ? { notes: optionalString(body, "notes", 500) ?? null } : {}),
        },
        include,
      });
      await writeAudit(user, "attendance.saved", "AttendanceRecord", saved.id, { employeeId, workDate: workDate.toISOString() }, tx);
      return saved;
    });
    return json({ record }, 201);
  } catch (error) {
    return apiError(error);
  }
}
