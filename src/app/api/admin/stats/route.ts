import { adminJson, requireAdmin } from "@/lib/admin";
import { logError } from "@/lib/db";
import { adminStats } from "@/lib/queries";

export async function GET(request: Request) {
  const deny = requireAdmin(request);
  if (deny) return deny;
  try {
    return adminJson(await adminStats());
  } catch (error) {
    await logError("admin stats failed", "/api/admin/stats", error instanceof Error ? error.name : "error");
    return adminJson({ error: "Could not read stats." }, 500);
  }
}
