import { NextResponse } from "next/server";

export async function readFields(request: Request): Promise<Record<string, string>> {
  const type = request.headers.get("content-type") || "";
  if (type.includes("application/json")) {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return {};
    const out: Record<string, string> = {};
    for (const [key, value] of Object.entries(body as Record<string, unknown>)) {
      if (typeof value === "string") out[key] = value;
      else if (typeof value === "number" && Number.isFinite(value)) out[key] = String(value);
    }
    return out;
  }
  const form = await request.formData();
  const out: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (typeof value === "string") out[key] = value;
  }
  return out;
}

function wantsJson(request: Request): boolean {
  const type = request.headers.get("content-type") || "";
  const accept = request.headers.get("accept") || "";
  return type.includes("application/json") || accept.includes("application/json");
}

export function finish(
  request: Request,
  success: { to: string; body: unknown },
  failure?: { status: number; to: string; error: string },
) {
  if (failure) {
    if (wantsJson(request)) {
      return Response.json({ error: failure.error }, { status: failure.status });
    }
    return NextResponse.redirect(new URL(failure.to, request.url), 303);
  }
  if (wantsJson(request)) return Response.json(success.body);
  return NextResponse.redirect(new URL(success.to, request.url), 303);
}
