import { logError } from "@/lib/db";
import { finish, readFields } from "@/lib/http";
import { addSubmission, submissionProblem } from "@/lib/queries";
import { overLimit } from "@/lib/rate-limit";
import { isCategoryName } from "@/lib/categories";
import { clip, emailProblem, normalizeEmail, safeHttpUrl } from "@/lib/validate";

export async function POST(request: Request) {
  const fields = await readFields(request);
  if (fields.website) {
    return finish(request, { to: "/submit?sent=1", body: { ok: true } });
  }
  const name = clip(fields.name || "", 120);
  const url = safeHttpUrl(fields.url || "");
  const category = (fields.category || "").trim();
  const oneLine = clip(fields.one_line || "", 280);
  const email = (fields.email || "").trim();
  if (name.length < 2 || !url || !isCategoryName(category) || oneLine.length < 10) {
    return finish(request, { to: "/submit?sent=1", body: {} }, {
      status: 400,
      to: "/submit?error=invalid",
      error: "Check the name, web address, category, and one-line description.",
    });
  }
  if (email && emailProblem(email)) {
    return finish(request, { to: "/submit?sent=1", body: {} }, {
      status: 400,
      to: "/submit?error=email",
      error: "Use a real email address, or leave the email blank.",
    });
  }
  try {
    if (await overLimit(request, "submit", 8)) {
      return finish(request, { to: "/submit?sent=1", body: {} }, {
        status: 429,
        to: "/submit?error=rate",
        error: "Too many submissions from this network. Try again later.",
      });
    }
    const problem = await submissionProblem(url);
    if (problem) {
      return finish(request, { to: `/submit?error=${problem}`, body: {} }, {
        status: 409,
        to: `/submit?error=${problem}`,
        error: problem === "listed" ? "That web address is already listed." : "That web address is already in the review queue.",
      });
    }
    await addSubmission({
      name,
      url,
      category,
      oneLine,
      useCase: clip(fields.em_use_case || "", 500),
      pricing: clip(fields.pricing || "", 200),
      email: email ? normalizeEmail(email) : "",
      note: clip(fields.note || "", 2000),
    });
    return finish(request, { to: "/submit?sent=1", body: { ok: true } });
  } catch (error) {
    await logError("submit failed", "/api/submit", error instanceof Error ? error.name : "error");
    return finish(request, { to: "/submit?sent=1", body: {} }, {
      status: 500,
      to: "/submit?error=invalid",
      error: "Could not save that submission.",
    });
  }
}
