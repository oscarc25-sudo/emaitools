import { logError } from "@/lib/db";
import { recordPageview } from "@/lib/queries";

const PATH = /^\/[a-z0-9/_-]*$/;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const path = body && typeof body === "object" && "path" in body ? String((body as { path: unknown }).path) : "";
  if (!PATH.test(path) || path.length > 180 || path.startsWith("/api") || path.startsWith("/go")) {
    return Response.json({ ok: true });
  }
  try {
    await recordPageview(path);
  } catch (error) {
    await logError("pageview failed", path, error instanceof Error ? error.name : "error");
  }
  return Response.json({ ok: true });
}
