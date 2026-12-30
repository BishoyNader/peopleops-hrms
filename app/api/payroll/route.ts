import { payrollLine } from "@/lib/logic.mjs";
import { requireUser, writeAudit } from "@/lib/server/auth";
import { prisma } from "@/lib/server/db";
import { ApiError, apiError, json, optionalNumber, optionalString, pagination, parseDate, readJson, requiredString } from "@/lib/server/http";
import { tenantWhere } from "@/lib/server/security.mjs";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireUser("payroll:read");
    const { page, pageSize, skip, take } = pagination(request);

    if (user.role === "ADMIN" || user.role === "HR_MANAGER") {
      const where = tenantWhere(user.tenantId);
      const [items, total] = await Promise.all([
        prisma.payrollRun.findMany({
          where,
          include: { _count: { select: { payslips: true } } },
          orderBy: { periodStart: "desc" },
          skip,
          take,
        }),
        prisma.payrollRun.count({ where }),
      ]);
      return json({ items, page, pageSize, total });
    }

    const where = tenantWhere(user.tenantId, { employeeId: user.employee?.id ?? "__no_employee__" });
    const [items, total] = await Promise.all([
      prisma.payslip.findMany({
        where,
        include: { payrollRun: { select: { id: true, period: true, status: true, currency: true, paidAt: true } } },
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      prisma.payslip.count({ where }),
    ]);
    return json({ items, page, pageSize, total });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser("payroll:write");
    const body = await readJson(request);
    const period = requiredString(body, "period", 40);
    const periodStart = parseDate(body.periodStart, "periodStart");
    const periodEnd = parseDate(body.periodEnd, "periodEnd");
    if (periodEnd < periodStart) throw new ApiError(400, "periodEnd must be on or after periodStart");
    const taxRate = optionalNumber(body, "taxRate") ?? Number(user.tenant.taxRate);
    const socialRate = optionalNumber(body, "socialRate") ?? Number(user.tenant.socialRate);
    if (taxRate > 100 || socialRate > 100) throw new ApiError(400, "taxRate and socialRate cannot exceed 100");
    const adjustments = (body.adjustments && typeof body.adjustments === "object" && !Array.isArray(body.adjustments))
      ? body.adjustments as Record<string, Record<string, unknown>>
      : {};

    const employees = await prisma.employee.findMany({
      where: tenantWhere(user.tenantId, { status: { in: ["ACTIVE", "PROBATION", "ON_LEAVE"] } }),
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    });
    if (!employees.length) throw new ApiError(409, "No active employees available for payroll");

    const lines = employees.map((employee) => {
      const adjustment = adjustments[employee.id] ?? {};
      const amount = (field: string) => {
        const value = Number(adjustment[field] ?? 0);
        if (!Number.isFinite(value) || value < 0) throw new ApiError(400, `Invalid payroll adjustment ${field} for ${employee.employeeCode}`);
        return value;
      };
      const line = payrollLine(
        {
          salary: Number(employee.salary),
          allowances: Number(employee.allowances),
          overtime: amount("overtime"),
          bonus: amount("bonus"),
          deductions: amount("deductions"),
        },
        { taxRate, socialRate },
      );
      return { employee, line };
    });

    const grossTotal = lines.reduce((sum, item) => sum + item.line.gross, 0);
    const deductionTotal = lines.reduce((sum, item) => sum + item.line.deductions, 0);
    const netTotal = lines.reduce((sum, item) => sum + item.line.net, 0);

    const run = await prisma.$transaction(async (tx) => {
      const created = await tx.payrollRun.create({
        data: {
          tenantId: user.tenantId,
          period,
          periodStart,
          periodEnd,
          currency: optionalString(body, "currency", 10) ?? user.tenant.currency,
          taxRate,
          socialRate,
          grossTotal,
          deductionTotal,
          netTotal,
          payslips: {
            create: lines.map(({ employee, line }) => ({
              tenantId: user.tenantId,
              employeeId: employee.id,
              base: line.base,
              allowances: line.allowances,
              overtime: line.overtime,
              bonus: line.bonus,
              gross: line.gross,
              tax: line.tax,
              social: line.social,
              otherDeductions: line.other,
              deductions: line.deductions,
              net: line.net,
            })),
          },
        },
        include: {
          payslips: {
            include: { employee: { select: { id: true, employeeCode: true, firstName: true, lastName: true, jobTitle: true } } },
          },
        },
      });
      await writeAudit(user, "payroll.created", "PayrollRun", created.id, { period, employees: employees.length, netTotal }, tx);
      return created;
    });
    return json({ run }, 201);
  } catch (error) {
    return apiError(error);
  }
}
