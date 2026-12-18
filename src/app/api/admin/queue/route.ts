import { adminJson, requireAdmin } from "@/lib/admin";
import { logError } from "@/lib/db";
import { adminQueue } from "@/lib/queries";

export async function GET(request: Request) {
  const deny = requireAdmin(request);
  if (deny) return deny;
  try {
    return adminJson({ submissions: await adminQueue() });
  } catch (error) {
    await logError("admin queue failed", "/api/admin/queue", error instanceof Error ? error.name : "error");
    return adminJson({ error: "Could not read the queue." }, 500);
  }
}
