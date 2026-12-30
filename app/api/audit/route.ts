import { requireUser } from "@/lib/server/auth";
import { prisma } from "@/lib/server/db";
import { apiError, json, pagination } from "@/lib/server/http";
import { tenantWhere } from "@/lib/server/security.mjs";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireUser("audit:read");
    const { page, pageSize, skip, take, searchParams } = pagination(request);
    const entityType = searchParams.get("entityType")?.trim();
    const where = tenantWhere(user.tenantId, entityType ? { entityType } : {});
    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: { actor: { select: { id: true, name: true, email: true, role: true } } },
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      prisma.auditLog.count({ where }),
    ]);
    return json({ items, page, pageSize, total });
  } catch (error) {
    return apiError(error);
  }
}
