import { publicUser, requireUser } from "@/lib/server/auth";
import { apiError, json } from "@/lib/server/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser();
    return json({ user: publicUser(user) });
  } catch (error) {
    return apiError(error);
  }
}
