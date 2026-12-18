import { adminJson, requireAdmin } from "@/lib/admin";
import { logError } from "@/lib/db";
import { readFields } from "@/lib/http";
import { adminSponsors, saveSponsorWeek } from "@/lib/queries";
import { safeHttpUrl } from "@/lib/validate";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: Request) {
  const deny = requireAdmin(request);
  if (deny) return deny;
  try {
    return adminJson(await adminSponsors());
  } catch (error) {
    await logError("admin sponsors failed", "/api/admin/sponsors", error instanceof Error ? error.name : "error");
    return adminJson({ error: "Could not read sponsors." }, 500);
  }
}

export async function POST(request: Request) {
  const deny = requireAdmin(request);
  if (deny) return deny;
  const fields = await readFields(request);
  const weekStart = (fields.week_start || "").trim();
  const status = fields.status === "booked" ? "booked" : fields.status === "open" ? "open" : "";
  if (!DATE.test(weekStart) || !status) {
    return adminJson({ error: "week_start (YYYY-MM-DD) and status (open or booked) are required." }, 400);
  }
  const sponsorName = (fields.sponsor_name || "").trim().slice(0, 80);
  const slug = (fields.slug || "").trim().toLowerCase();
  const destination = (fields.destination_url || "").trim();
  if (status === "booked") {
    if (!sponsorName || !SLUG.test(slug) || slug === "your-tool-here" || slug.length > 80) {
      return adminJson({ error: "A booked week needs a name and a slug." }, 400);
    }
    const safe = safeHttpUrl(destination);
    if (!safe) return adminJson({ error: "A booked week needs an http(s) destination." }, 400);
    try {
      const week = await saveSponsorWeek({
        weekStart,
        sponsorName,
        slug,
        destinationUrl: safe,
        status,
      });
      return adminJson({ ok: true, week });
    } catch (error) {
      await logError("save sponsor failed", "/api/admin/sponsors", error instanceof Error ? error.name : "error");
      return adminJson({ error: "Could not save that week." }, 500);
    }
  }
  try {
    const week = await saveSponsorWeek({
      weekStart,
      sponsorName: sponsorName || null,
      slug: SLUG.test(slug) ? slug : null,
      destinationUrl: destination ? safeHttpUrl(destination) : null,
      status: "open",
    });
    return adminJson({ ok: true, week });
  } catch (error) {
    await logError("save sponsor failed", "/api/admin/sponsors", error instanceof Error ? error.name : "error");
    return adminJson({ error: "Could not save that week." }, 500);
  }
}
