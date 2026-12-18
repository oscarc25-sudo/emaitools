export const DISCLAIMER =
  "EM AI Tools is an independent site. Listings are not endorsements. Verify any tool against your agency's policies before you use it or upload data.";

export const PII_NOTICE =
  "Do not paste sensitive information, personal data (PII), or non-public operational details into an AI tool. Use placeholders.";

export const AAR_DISCLAIMER =
  "Not an official FEMA product. Based on publicly available HSEEP guidance. Verify the result against your jurisdiction's requirements.";

export function siteUrl(): string {
  const explicit = process.env.SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  return "https://emaitools.com";
}

export function formatLongDate(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function num(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}
