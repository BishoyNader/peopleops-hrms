import { cookies, headers } from "next/headers";
import { prisma, isDatabaseConfigured } from "./db";
import { ApiError } from "./http";
import { createSessionToken, hasPermission, hashSessionToken } from "./security.mjs";

export const SESSION_COOKIE = "peopleops_session";

function sessionTtlMs() {
  const days = Number(process.env.SESSION_TTL_DAYS ?? 7);
  return Math.min(30, Math.max(1, Number.isFinite(days) ? days : 7)) * 24 * 60 * 60 * 1000;
}

export async function createSession(userId: string) {
  const token = createSessionToken();
  const expiresAt = new Date(Date.now() + sessionTtlMs());
  const headerStore = await headers();
  await prisma.session.create({
    data: {
      userId,
      tokenHash: hashSessionToken(token),
      expiresAt,
      userAgent: headerStore.get("user-agent")?.slice(0, 500),
      ipAddress: headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() || null,
    },
  });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
  return expiresAt;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token && isDatabaseConfigured) {
    await prisma.session.deleteMany({ where: { tokenHash: hashSessionToken(token) } });
  }
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0),
  });
}

export async function getCurrentUser() {
  if (!isDatabaseConfigured) return null;
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    include: {
      user: {
        include: {
          tenant: true,
          employee: { include: { department: true } },
        },
      },
    },
  });
  if (!session || session.expiresAt <= new Date() || !session.user.isActive) {
    if (session) await prisma.session.delete({ where: { id: session.id } }).catch(() => undefined);
    return null;
  }
  return session.user;
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

export async function requireUser(permission?: string): Promise<CurrentUser> {
  if (!isDatabaseConfigured) {
    throw new ApiError(503, "Production database is not configured. Set DATABASE_URL to enable server APIs; demo mode remains available in the UI.");
  }
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "Authentication required");
  if (permission && !hasPermission(user.role, permission)) {
    throw new ApiError(403, `Missing permission: ${permission}`);
  }
  return user;
}

export function publicUser(user: CurrentUser) {
  return {
    id: user.id,
    tenantId: user.tenantId,
    email: user.email,
    name: user.name,
    role: user.role,
    tenant: {
      id: user.tenant.id,
      slug: user.tenant.slug,
      name: user.tenant.name,
      plan: user.tenant.plan,
      currency: user.tenant.currency,
      timezone: user.tenant.timezone,
    },
    employee: user.employee
      ? {
          id: user.employee.id,
          employeeCode: user.employee.employeeCode,
          firstName: user.employee.firstName,
          lastName: user.employee.lastName,
          jobTitle: user.employee.jobTitle,
          department: user.employee.department?.name ?? null,
          managerId: user.employee.managerId,
        }
      : null,
  };
}

export async function writeAudit(
  user: Pick<CurrentUser, "id" | "tenantId">,
  action: string,
  entityType: string,
  entityId?: string,
  metadata?: Record<string, unknown>,
  tx: any = prisma,
) {
  const headerStore = await headers().catch(() => null);
  return tx.auditLog.create({
    data: {
      tenantId: user.tenantId,
      actorId: user.id,
      action,
      entityType,
      entityId,
      metadata,
      ipAddress: headerStore?.get("x-forwarded-for")?.split(",")[0]?.trim() || null,
    },
  });
}
