import { requireUser, writeAudit } from "@/lib/server/auth";
import { prisma } from "@/lib/server/db";
import { ApiError, apiError, json, readJson, requiredString } from "@/lib/server/http";
import { hasPermission, tenantWhere } from "@/lib/server/security.mjs";

export const dynamic = "force-dynamic";

const include = {
  employee: { select: { id: true, firstName: true, lastName: true, jobTitle: true, managerId: true, leaveBalance: true } },
  approver: { select: { id: true, firstName: true, lastName: true } },
} as const;

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser("leave:write");
    const { id } = await params;
    const body = await readJson(request);
    const action = requiredString(body, "action", 30).toLowerCase();
    if (!["approve", "reject", "cancel"].includes(action)) throw new ApiError(400, "action must be approve, reject or cancel");

    const leave = await prisma.$transaction(async (tx) => {
      const existing = await tx.leaveRequest.findFirst({
        where: tenantWhere(user.tenantId, { id }),
        include,
      });
      if (!existing) throw new ApiError(404, "Leave request not found");

      const isOwner = user.employee?.id === existing.employeeId;
      const isManager = user.role === "MANAGER" && user.employee?.id === existing.employee.managerId;
      const canApprove = hasPermission(user.role, "leave:approve") && (user.role !== "MANAGER" || isManager);

      if (action === "cancel") {
        if (!isOwner && user.role !== "ADMIN" && user.role !== "HR_MANAGER") throw new ApiError(403, "Cannot cancel another employee's leave");
        if (!["PENDING", "APPROVED"].includes(existing.status)) throw new ApiError(409, "Only pending or approved leave can be cancelled");
      } else {
        if (!canApprove) throw new ApiError(403, "You cannot decide this leave request");
        if (existing.status !== "PENDING") throw new ApiError(409, "Only pending leave can be approved or rejected");
        if (isOwner && user.role === "MANAGER") throw new ApiError(403, "Managers cannot approve their own leave");
      }

      const nextStatus = action === "approve" ? "APPROVED" : action === "reject" ? "REJECTED" : "CANCELLED";
      if (action === "approve" && existing.type.toLowerCase() === "annual") {
        if (Number(existing.employee.leaveBalance) < Number(existing.days)) throw new ApiError(409, "Insufficient annual leave balance");
        await tx.employee.update({
          where: { id: existing.employeeId },
          data: { leaveBalance: { decrement: existing.days } },
        });
      }
      if (action === "cancel" && existing.status === "APPROVED" && existing.type.toLowerCase() === "annual") {
        await tx.employee.update({
          where: { id: existing.employeeId },
          data: { leaveBalance: { increment: existing.days } },
        });
      }

      const updated = await tx.leaveRequest.update({
        where: { id },
        data: {
          status: nextStatus as any,
          approverId: action === "cancel" ? existing.approverId : user.employee?.id ?? null,
          decidedAt: new Date(),
        },
        include,
      });
      await writeAudit(user, `leave.${nextStatus.toLowerCase()}`, "LeaveRequest", id, { employeeId: existing.employeeId, days: Number(existing.days) }, tx);
      return updated;
    });
    return json({ leave });
  } catch (error) {
    return apiError(error);
  }
}
