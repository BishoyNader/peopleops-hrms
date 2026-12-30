import { destroySession, getCurrentUser, writeAudit } from "@/lib/server/auth";
import { apiError, json } from "@/lib/server/http";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (user) await writeAudit(user, "auth.logout", "User", user.id);
    await destroySession();
    return json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
