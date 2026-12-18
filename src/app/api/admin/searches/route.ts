import { adminJson, requireAdmin } from "@/lib/admin";
import { logError } from "@/lib/db";
import { adminSearches } from "@/lib/queries";

export async function GET(request: Request) {
  const deny = requireAdmin(request);
  if (deny) return deny;
  try {
    return adminJson({ searches: await adminSearches() });
  } catch (error) {
    await logError("admin searches failed", "/api/admin/searches", error instanceof Error ? error.name : "error");
    return adminJson({ error: "Could not read searches." }, 500);
  }
}
