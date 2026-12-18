import { adminJson, requireAdmin } from "@/lib/admin";
import { logError } from "@/lib/db";
import { readFields } from "@/lib/http";
import { approveSubmission } from "@/lib/queries";

export async function POST(request: Request) {
  const deny = requireAdmin(request);
  if (deny) return deny;
  const fields = await readFields(request);
  const id = Number(fields.id);
  if (!Number.isInteger(id) || id <= 0) {
    return adminJson({ error: "A submission id is required." }, 400);
  }
  try {
    const result = await approveSubmission(id);
    if ("error" in result && result.error === "not_found") {
      return adminJson({ error: "Submission not found." }, 404);
    }
    if ("error" in result && result.error === "already") {
      return adminJson({ error: "Already approved." }, 409);
    }
    return adminJson({ ok: true, slug: "slug" in result ? result.slug : null });
  } catch (error) {
    await logError("approve failed", "/api/admin/approve", error instanceof Error ? error.name : "error");
    return adminJson({ error: "Could not approve that submission." }, 500);
  }
}
