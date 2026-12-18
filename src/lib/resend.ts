export type ResendStatus = "skipped" | "added" | "failed";

export async function addToResend(email: string): Promise<ResendStatus> {
  const key = process.env.RESEND_API_KEY?.trim() ?? "";
  const audience = process.env.RESEND_AUDIENCE_ID?.trim() || process.env.RESEND_SEGMENT_ID?.trim() || "";
  if (!key || !audience) return "skipped";
  try {
    const segment = audience.startsWith("seg_");
    const response = await fetch(
      segment
        ? "https://api.resend.com/contacts"
        : `https://api.resend.com/audiences/${encodeURIComponent(audience)}/contacts`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          segment
            ? { email, unsubscribed: false, segments: [{ id: audience }] }
            : { email, unsubscribed: false },
        ),
      },
    );
    if (response.ok) return "added";
    if (!segment && (response.status === 404 || response.status === 405 || response.status === 422)) {
      const retry = await fetch("https://api.resend.com/contacts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          unsubscribed: false,
          segments: [{ id: audience }],
        }),
      });
      return retry.ok ? "added" : "failed";
    }
    return "failed";
  } catch {
    return "failed";
  }
}
