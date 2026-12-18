import { publicStats } from "@/lib/queries";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sponsor the directory",
  description: "Sponsor a week on EM AI Tools. See live subscriber and pageview counts, and send a note.",
  alternates: { canonical: "/sponsor" },
  openGraph: { url: "/sponsor" },
};

export default async function SponsorPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const params = await searchParams;
  const stats = await publicStats();
  return (
    <main id="content" className="wrap">
      <h1>Sponsor the directory</h1>
      <p className="lede">
        A booked week replaces the “Your tool here” line in the bar. The link goes through a counter on this site.
        There is no checkout. Pricing is arranged by email.
      </p>
      <div className="stats">
        <div className="stat-card">
          <p className="stat">{stats.signups}</p>
          <p>Subscribers</p>
        </div>
        <div className="stat-card">
          <p className="stat">{stats.pageviews}</p>
          <p>Pageviews this month</p>
        </div>
      </div>
      <p className="help">
        Subscribers are email addresses stored by this site. Pageviews are page loads recorded by this site since the
        first of the month, UTC.
      </p>
      <h2>Get in touch</h2>
      {params.sent ? <p className="notice">Received. We will reply by email if we can take a sponsor.</p> : null}
      {params.error === "rate" ? (
        <p className="notice error">Too many notes from this network. Try again later.</p>
      ) : params.error ? (
        <p className="notice error">Check the name, email, and message.</p>
      ) : null}
      <form className="form-card" method="post" action="/api/inquiries">
        <label>
          Name
          <input name="name" required minLength={2} maxLength={120} />
        </label>
        <label>
          Email
          <input name="email" type="email" required maxLength={254} autoComplete="email" />
        </label>
        <label>
          Organization, optional
          <input name="organization" maxLength={160} />
        </label>
        <label>
          Message
          <textarea name="message" required minLength={10} maxLength={4000} />
        </label>
        <input className="hp" tabIndex={-1} autoComplete="off" name="website" aria-hidden="true" defaultValue="" />
        <button type="submit">Send</button>
      </form>
    </main>
  );
}
