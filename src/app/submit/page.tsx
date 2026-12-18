import { CATEGORIES } from "@/lib/categories";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Submit a tool",
  description: "Suggest an AI tool for the emergency management directory. Submissions are reviewed before they are listed.",
  alternates: { canonical: "/submit" },
  openGraph: { url: "/submit" },
};

const messages: Record<string, string> = {
  sent: "Received. It will not appear in the directory until it is reviewed.",
  invalid: "Check the name, web address, category, and one-line description.",
  listed: "That web address is already listed.",
  queued: "That web address is already in the review queue.",
  email: "Use a real email address, or leave the email blank.",
  rate: "Too many submissions from this network. Try again later.",
};

export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const params = await searchParams;
  const note = params.sent ? messages.sent : params.error ? messages[params.error] : "";
  return (
    <main id="content" className="wrap">
      <h1>Submit a tool</h1>
      <p className="lede">Suggestions are reviewed before they appear. Nothing goes live automatically.</p>
      {note ? <p className={params.error ? "notice error" : "notice"}>{note}</p> : null}
      <form className="form-card" method="post" action="/api/submit">
        <label>
          Tool name
          <input name="name" required minLength={2} maxLength={120} />
        </label>
        <label>
          Web address
          <input name="url" type="url" required placeholder="https://" maxLength={500} />
        </label>
        <label>
          Category
          <select name="category" required defaultValue="">
            <option value="" disabled>
              Select a category
            </option>
            {CATEGORIES.map((category) => (
              <option key={category.slug} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          One-line description
          <input name="one_line" required minLength={10} maxLength={280} />
          <span className="help">What it does, in one sentence. Do not paste a sales pitch.</span>
        </label>
        <label>
          An emergency management use
          <textarea name="em_use_case" maxLength={500} />
        </label>
        <label>
          Pricing, if you know it
          <input name="pricing" maxLength={200} />
        </label>
        <label>
          Your email, optional
          <input name="email" type="email" maxLength={254} autoComplete="email" />
          <span className="help">Only if we need to ask a follow-up. Not published.</span>
        </label>
        <label>
          Note, optional
          <textarea name="note" maxLength={2000} />
        </label>
        <input className="hp" tabIndex={-1} autoComplete="off" name="website" aria-hidden="true" defaultValue="" />
        <button type="submit">Submit for review</button>
      </form>
    </main>
  );
}
