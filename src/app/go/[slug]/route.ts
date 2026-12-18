import { NextResponse } from "next/server";
import { logError } from "@/lib/db";
import { recordSponsorClick, sponsorDestination } from "@/lib/queries";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function GET(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (!SLUG.test(slug) || slug.length > 80) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const destination = await sponsorDestination(slug);
  if (!destination) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const referrer = request.headers.get("referer");
  const safeReferrer =
    referrer && /^https?:\/\//i.test(referrer) && referrer.length <= 300 ? referrer : null;
  try {
    await recordSponsorClick(slug, safeReferrer);
  } catch (error) {
    await logError("sponsor click failed", `/go/${slug}`, error instanceof Error ? error.name : "error");
  }
  if (destination.startsWith("/")) {
    return NextResponse.redirect(new URL(destination, request.url), 302);
  }
  return NextResponse.redirect(destination, 302);
}
