import { requireUser, writeAudit } from "@/lib/server/auth";
import { prisma } from "@/lib/server/db";
import { apiError, json, optionalNumber, optionalString, readJson, requiredString } from "@/lib/server/http";
import { tenantWhere } from "@/lib/server/security.mjs";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser("departments:read");
    const items = await prisma.department.findMany({
      where: tenantWhere(user.tenantId),
      include: { _count: { select: { employees: true, jobs: true } } },
      orderBy: { name: "asc" },
    });
    return json({ items });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser("departments:write");
    const body = await readJson(request);
    const department = await prisma.$transaction(async (tx) => {
      const created = await tx.department.create({
        data: {
          tenantId: user.tenantId,
          name: requiredString(body, "name", 120),
          location: optionalString(body, "location", 120),
          budget: optionalNumber(body, "budget"),
        },
      });
      await writeAudit(user, "department.created", "Department", created.id, { name: created.name }, tx);
      return created;
    });
    return json({ department }, 201);
  } catch (error) {
    return apiError(error);
  }
}
