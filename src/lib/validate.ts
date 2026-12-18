const EMAIL = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

const JUNK_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "test.test",
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamail.info",
  "guerrillamail.biz",
  "guerrillamail.de",
  "sharklasers.com",
  "grr.la",
  "yopmail.com",
  "yopmail.fr",
  "tempmail.com",
  "temp-mail.org",
  "10minutemail.com",
  "10minutemail.net",
  "trashmail.com",
  "trashmail.de",
  "dispostable.com",
  "getnada.com",
  "maildrop.cc",
  "fakeinbox.com",
  "emailondeck.com",
  "throwawaymail.com",
  "mailnesia.com",
  "tempmailo.com",
  "moakt.com",
  "spam4.me",
  "discard.email",
  "spamgourmet.com",
  "getairmail.com",
  "fake.com",
  "localhost",
  "invalid",
]);

const JUNK_LOCAL = new Set([
  "test",
  "testing",
  "asdf",
  "asdfgh",
  "asdfasdf",
  "qwerty",
  "qwertyuiop",
  "qwer",
  "fake",
  "spam",
  "aaa",
  "abc",
  "foo",
  "bar",
  "demo",
  "example",
  "null",
  "void",
  "none",
  "testuser",
  "tester",
  "noreply",
  "no-reply",
]);

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function emailProblem(value: string): string | null {
  const email = normalizeEmail(value);
  if (email.length > 254 || !EMAIL.test(email)) return "Use a real email address.";
  const [local, domain] = email.split("@");
  if (!local || !domain) return "Use a real email address.";
  const base = local.split("+")[0] ?? local;
  if (
    JUNK_DOMAINS.has(domain) ||
    [...JUNK_DOMAINS].some((junk) => domain.endsWith(`.${junk}`)) ||
    domain.endsWith(".example") ||
    domain.endsWith(".invalid") ||
    domain.endsWith(".test") ||
    domain.startsWith("test.")
  ) {
    return "Use a real email address.";
  }
  if (JUNK_LOCAL.has(base) || /^test\d*$/.test(base) || /^(.)\1{3,}$/.test(base)) {
    return "Use a real email address.";
  }
  return null;
}

export function safeHttpUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.username || url.password) return null;
    if (!url.hostname || url.hostname === "localhost" || !url.hostname.includes(".")) return null;
    url.hash = "";
    if (url.pathname !== "/") url.pathname = url.pathname.replace(/\/+$/, "");
    return url.toString();
  } catch {
    return null;
  }
}

export function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return slug || "tool";
}

export function clip(value: string, max: number): string {
  return value.trim().slice(0, max);
}
