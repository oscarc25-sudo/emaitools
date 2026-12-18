import { finish, readFields } from "@/lib/http";
import { addSignup } from "@/lib/queries";
import { overLimit } from "@/lib/rate-limit";
import { addToResend } from "@/lib/resend";
import { logError } from "@/lib/db";
import { emailProblem, normalizeEmail } from "@/lib/validate";

export async function POST(request: Request) {
  const fields = await readFields(request);
  if (fields.website) {
    return finish(request, { to: "/subscribed", body: { ok: true } });
  }
  const email = normalizeEmail(fields.email || "");
  if (emailProblem(email)) {
    return finish(request, { to: "/subscribed", body: {} }, {
      status: 400,
      to: "/?error=email",
      error: "Use a real email address.",
    });
  }
  try {
    if (await overLimit(request, "signup", 5)) {
      return finish(request, { to: "/subscribed", body: {} }, {
        status: 429,
        to: "/?error=rate",
        error: "Too many signups from this network. Try again later.",
      });
    }
    const resendStatus = await addToResend(email);
    const created = await addSignup(email, resendStatus);
    return finish(request, {
      to: created ? "/subscribed" : "/subscribed?already=1",
      body: { ok: true, already: !created },
    });
  } catch (error) {
    await logError("signup failed", "/api/signup", error instanceof Error ? error.name : "error");
    return finish(request, { to: "/subscribed", body: {} }, {
      status: 500,
      to: "/?error=email",
      error: "Could not save that address.",
    });
  }
}
