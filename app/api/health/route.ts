import { isDatabaseConfigured, prisma } from "@/lib/server/db";
import { json } from "@/lib/server/http";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured) {
    return json({ status: "ok", mode: "demo", database: "not-configured", timestamp: new Date().toISOString() });
  }
  try {
    await prisma.$queryRaw`SELECT 1`;
    return json({ status: "ok", mode: "production", database: "connected", timestamp: new Date().toISOString() });
  } catch {
    return json({ status: "degraded", mode: "production", database: "unreachable", timestamp: new Date().toISOString() }, 503);
  }
}
