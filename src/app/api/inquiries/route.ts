import { logError } from "@/lib/db";
import { finish, readFields } from "@/lib/http";
import { addInquiry } from "@/lib/queries";
import { overLimit } from "@/lib/rate-limit";
import { clip, emailProblem, normalizeEmail } from "@/lib/validate";

export async function POST(request: Request) {
  const fields = await readFields(request);
  if (fields.website) {
    return finish(request, { to: "/sponsor?sent=1", body: { ok: true } });
  }
  const name = clip(fields.name || "", 120);
  const email = normalizeEmail(fields.email || "");
  const message = clip(fields.message || "", 4000);
  if (name.length < 2 || emailProblem(email) || message.length < 10) {
    return finish(request, { to: "/sponsor?sent=1", body: {} }, {
      status: 400,
      to: "/sponsor?error=1",
      error: "Check the name, email, and message.",
    });
  }
  try {
    if (await overLimit(request, "inquiry", 8)) {
      return finish(request, { to: "/sponsor?sent=1", body: {} }, {
        status: 429,
        to: "/sponsor?error=rate",
        error: "Too many notes from this network. Try again later.",
      });
    }
    await addInquiry({
      name,
      email,
      organization: clip(fields.organization || "", 160),
      message,
    });
    return finish(request, { to: "/sponsor?sent=1", body: { ok: true } });
  } catch (error) {
    await logError("inquiry failed", "/api/inquiries", error instanceof Error ? error.name : "error");
    return finish(request, { to: "/sponsor?sent=1", body: {} }, {
      status: 500,
      to: "/sponsor?error=1",
      error: "Could not save that note.",
    });
  }
}
