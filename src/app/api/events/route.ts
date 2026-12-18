import { logError } from "@/lib/db";
import { recordAarExport } from "@/lib/queries";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const event = body && typeof body === "object" && "event" in body ? (body as { event: unknown }).event : "";
  if (event !== "aar_export") {
    return Response.json({ error: "Unknown event" }, { status: 400 });
  }
  try {
    await recordAarExport();
  } catch (error) {
    await logError("aar export count failed", "/api/events", error instanceof Error ? error.name : "error");
  }
  return Response.json({ ok: true });
}
