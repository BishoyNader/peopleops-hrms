import { createSession, publicUser, writeAudit } from "@/lib/server/auth";
import { isDatabaseConfigured, prisma } from "@/lib/server/db";
import { ApiError, apiError, json, readJson, requiredString } from "@/lib/server/http";
import { verifyPassword } from "@/lib/server/security.mjs";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    if (!isDatabaseConfigured) throw new ApiError(503, "Production database is not configured");
    const body = await readJson(request);
    const tenantSlug = requiredString(body, "tenantSlug", 80).toLowerCase();
    const email = requiredString(body, "email", 200).toLowerCase();
    const password = requiredString(body, "password", 200);

    const tenant = await prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    const user = tenant
      ? await prisma.user.findUnique({
          where: { tenantId_email: { tenantId: tenant.id, email } },
          include: { tenant: true, employee: { include: { department: true } } },
        })
      : null;

    // Same response for unknown tenant, unknown email and bad password.
    if (!user || !user.isActive || !(await verifyPassword(password, user.passwordHash))) {
      throw new ApiError(401, "Invalid tenant, email or password");
    }

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const expiresAt = await createSession(user.id);
    await writeAudit(user, "auth.login", "User", user.id);
    return json({ user: publicUser(user), expiresAt });
  } catch (error) {
    return apiError(error);
  }
}
