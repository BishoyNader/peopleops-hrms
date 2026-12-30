import { requireUser, writeAudit } from "@/lib/server/auth";
import { prisma } from "@/lib/server/db";
import { ApiError, apiError, json, readJson, requiredString } from "@/lib/server/http";
import { tenantWhere } from "@/lib/server/security.mjs";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser("payroll:read");
    const { id } = await params;
    const run = await prisma.payrollRun.findFirst({
      where: tenantWhere(user.tenantId, { id }),
      include: {
        payslips: {
          where: user.role === "ADMIN" || user.role === "HR_MANAGER"
            ? undefined
            : { employeeId: user.employee?.id ?? "__no_employee__" },
          include: { employee: { select: { id: true, employeeCode: true, firstName: true, lastName: true, jobTitle: true } } },
          orderBy: { employee: { lastName: "asc" } },
        },
      },
    });
    if (!run || ((user.role === "MANAGER" || user.role === "EMPLOYEE") && run.payslips.length === 0)) {
      throw new ApiError(404, "Payroll run not found");
    }
    const safeRun = user.role === "ADMIN" || user.role === "HR_MANAGER"
      ? run
      : { ...run, grossTotal: undefined, deductionTotal: undefined, netTotal: undefined };
    return json({ run: safeRun });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser("payroll:write");
    const { id } = await params;
    const body = await readJson(request);
    const action = requiredString(body, "action", 30).toLowerCase();
    if (!["approve", "pay", "cancel"].includes(action)) throw new ApiError(400, "action must be approve, pay or cancel");

    const run = await prisma.$transaction(async (tx) => {
      const existing = await tx.payrollRun.findFirst({ where: tenantWhere(user.tenantId, { id }) });
      if (!existing) throw new ApiError(404, "Payroll run not found");
      const transitions: Record<string, string[]> = {
        approve: ["DRAFT"],
        pay: ["APPROVED"],
        cancel: ["DRAFT", "APPROVED"],
      };
      if (!transitions[action].includes(existing.status)) {
        throw new ApiError(409, `Cannot ${action} a payroll run in ${existing.status} status`);
      }
      const status = action === "approve" ? "APPROVED" : action === "pay" ? "PAID" : "CANCELLED";
      const updated = await tx.payrollRun.update({
        where: { id },
        data: { status: status as any, paidAt: action === "pay" ? new Date() : existing.paidAt },
        include: { _count: { select: { payslips: true } } },
      });
      await writeAudit(user, `payroll.${status.toLowerCase()}`, "PayrollRun", id, { period: existing.period }, tx);
      return updated;
    });
    return json({ run });
  } catch (error) {
    return apiError(error);
  }
}
