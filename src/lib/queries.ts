import { compareCategory } from "@/lib/categories";
import { logError, sql, transaction, type Query } from "@/lib/db";
import { num } from "@/lib/site";
import { clip, safeHttpUrl, slugify } from "@/lib/validate";

export type Entry = {
  id: number;
  name: string;
  slug: string;
  url: string;
  one_line: string;
  category: string;
  em_use_cases: string[];
  pricing: string;
  data_caution: string;
  em_specific: boolean;
  source_url: string;
  verified_date: string;
  kind: string;
};

export type Prompt = {
  id: number;
  title: string;
  slug: string;
  category: string;
  prompt_text: string;
  tip: string;
};

type EntryRow = Omit<Entry, "em_use_cases" | "em_specific" | "verified_date"> & {
  em_use_cases: unknown;
  em_specific: unknown;
  verified_date: unknown;
};

function asDate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const utcMidnight =
      value.getUTCHours() === 0 && value.getUTCMinutes() === 0 && value.getUTCSeconds() === 0;
    const localMidnight = value.getHours() === 0 && value.getMinutes() === 0 && value.getSeconds() === 0;
    const useLocal = localMidnight && !utcMidnight;
    const year = useLocal ? value.getFullYear() : value.getUTCFullYear();
    const month = (useLocal ? value.getMonth() : value.getUTCMonth()) + 1;
    const day = useLocal ? value.getDate() : value.getUTCDate();
    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }
  const text = String(value ?? "");
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(text);
  return match ? match[1] : text.slice(0, 10);
}

function mapEntry(row: EntryRow): Entry {
  const uses = row.em_use_cases;
  return {
    id: Number(row.id),
    name: row.name,
    slug: row.slug,
    url: row.url,
    one_line: row.one_line,
    category: row.category,
    em_use_cases: Array.isArray(uses) ? uses.filter((item) => typeof item === "string") : [],
    pricing: row.pricing,
    data_caution: row.data_caution,
    em_specific: row.em_specific === true || row.em_specific === "t" || row.em_specific === "true",
    source_url: row.source_url,
    verified_date: asDate(row.verified_date),
    kind: row.kind,
  };
}

const entryColumns = `id, name, slug, url, one_line, category, em_use_cases, pricing, data_caution, em_specific, source_url, verified_date, kind`;

export async function listEntries(): Promise<Entry[]> {
  const rows = await sql<EntryRow>(
    `select ${entryColumns} from entries where status = 'published' order by name asc`,
  );
  return rows.map(mapEntry).sort((a, b) => {
    if (a.em_specific !== b.em_specific) return a.em_specific ? -1 : 1;
    const category = compareCategory(a.category, b.category);
    if (category !== 0) return category;
    return a.name.localeCompare(b.name);
  });
}

export async function listEntriesByCategory(category: string): Promise<Entry[]> {
  const rows = await sql<EntryRow>(
    `select ${entryColumns} from entries where status = 'published' and category = $1 order by em_specific desc, name asc`,
    [category],
  );
  return rows.map(mapEntry);
}

export async function getEntry(slug: string): Promise<Entry | null> {
  const rows = await sql<EntryRow>(
    `select ${entryColumns} from entries where status = 'published' and slug = $1`,
    [slug],
  );
  return rows[0] ? mapEntry(rows[0]) : null;
}

export async function listPrompts(): Promise<Prompt[]> {
  const rows = await sql<Prompt>(
    `select id, title, slug, category, prompt_text, tip from prompts order by id asc`,
  );
  return rows.sort((a, b) => compareCategory(a.category, b.category) || a.title.localeCompare(b.title));
}

export async function listPromptsByCategory(category: string): Promise<Prompt[]> {
  return sql<Prompt>(
    `select id, title, slug, category, prompt_text, tip from prompts where category = $1 order by id asc`,
    [category],
  );
}

function likePattern(query: string): string {
  return `%${query.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

export async function searchAll(raw: string): Promise<{ entries: Entry[]; prompts: Prompt[] }> {
  const query = raw.trim().replace(/\s+/g, " ").slice(0, 120);
  if (query.length < 2) return { entries: [], prompts: [] };
  const pattern = likePattern(query);
  const [entries, prompts] = await Promise.all([
    sql<EntryRow>(
      `select ${entryColumns} from entries
       where status = 'published' and (
         name ilike $1 escape '\\' or one_line ilike $1 escape '\\' or category ilike $1 escape '\\'
         or pricing ilike $1 escape '\\' or em_use_cases::text ilike $1 escape '\\'
       )
       order by em_specific desc, name asc
       limit 50`,
      [pattern],
    ),
    sql<Prompt>(
      `select id, title, slug, category, prompt_text, tip from prompts
       where title ilike $1 escape '\\' or tip ilike $1 escape '\\'
          or category ilike $1 escape '\\' or prompt_text ilike $1 escape '\\'
       order by title asc
       limit 30`,
      [pattern],
    ),
  ]);
  return { entries: entries.map(mapEntry), prompts };
}

export async function recordZeroSearch(raw: string) {
  const query = raw.trim().replace(/\s+/g, " ").toLowerCase().slice(0, 120);
  if (query.length < 2 || query.includes("@")) return;
  await sql(
    `insert into zero_result_searches (query)
     select $1
     where not exists (
       select 1 from zero_result_searches
       where query = $1 and created_at > now() - interval '1 day'
     )`,
    [query],
  );
}

export async function recordPageview(path: string) {
  const recent = await sql<{ n: unknown }>(
    `select count(*) as n from pageviews where created_at > now() - interval '1 minute'`,
  );
  if (num(recent[0]?.n) > 300) return;
  await sql(`insert into pageviews (path) values ($1)`, [path]);
}

export async function recordAarExport() {
  const recent = await sql<{ n: unknown }>(
    `select count(*) as n from usage_events
     where name = 'aar_export' and created_at > now() - interval '1 minute'`,
  );
  if (num(recent[0]?.n) > 60) return;
  await sql(`insert into usage_events (name) values ('aar_export')`);
}

export async function publicStats() {
  const rows = await sql<{ signups: unknown; pageviews: unknown }>(
    `select
       (select count(*) from signups) as signups,
       (select count(*) from pageviews
         where created_at >= (date_trunc('month', now() at time zone 'utc') at time zone 'utc')
       ) as pageviews`,
  );
  return { signups: num(rows[0]?.signups), pageviews: num(rows[0]?.pageviews) };
}

export async function currentSponsor(): Promise<{ name: string; href: string } | null> {
  const rows = await sql<{ sponsor_name: string | null; slug: string | null }>(
    `select sponsor_name, slug from sponsor_weeks
     where status = 'booked'
       and sponsor_name is not null
       and slug is not null
       and destination_url is not null
       and week_start <= current_date
       and week_start + 7 > current_date
     order by week_start desc
     limit 1`,
  );
  const row = rows[0];
  if (!row?.slug || !row.sponsor_name) return null;
  return { name: row.sponsor_name, href: `/go/${row.slug}` };
}

export async function sponsorDestination(slug: string): Promise<string | null> {
  if (slug === "your-tool-here") return "/sponsor";
  const rows = await sql<{ destination_url: string | null }>(
    `select destination_url from sponsor_weeks
     where slug = $1 and status = 'booked' and destination_url is not null
     order by week_start desc
     limit 1`,
    [slug],
  );
  const destination = rows[0]?.destination_url;
  if (!destination) return null;
  return safeHttpUrl(destination);
}

export async function recordSponsorClick(slug: string, referrer: string | null) {
  await sql(`insert into sponsor_clicks (slug, referrer) values ($1, $2)`, [
    slug.slice(0, 80),
    referrer ? referrer.slice(0, 300) : null,
  ]);
}

export async function addSignup(email: string, resendStatus: string) {
  const rows = await sql<{ id: number }>(
    `insert into signups (email, resend_status) values ($1, $2)
     on conflict (email) do nothing
     returning id`,
    [email, resendStatus],
  );
  return rows.length > 0;
}

export async function submissionProblem(url: string): Promise<"listed" | "queued" | null> {
  const listed = await sql<{ id: number }>(
    `select id from entries where status = 'published' and lower(url) = lower($1) limit 1`,
    [url],
  );
  if (listed.length > 0) return "listed";
  const queued = await sql<{ id: number }>(
    `select id from submissions where status = 'pending' and lower(url) = lower($1) limit 1`,
    [url],
  );
  if (queued.length > 0) return "queued";
  return null;
}

export async function addSubmission(input: {
  name: string;
  url: string;
  category: string;
  oneLine: string;
  useCase: string;
  pricing: string;
  email: string;
  note: string;
}) {
  await sql(
    `insert into submissions (name, url, category, one_line, em_use_case, pricing, submitter_email, note)
     values ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      input.name,
      input.url,
      input.category,
      input.oneLine,
      input.useCase,
      input.pricing,
      input.email,
      input.note,
    ],
  );
}

export async function addInquiry(input: {
  name: string;
  email: string;
  organization: string;
  message: string;
}) {
  await sql(
    `insert into sponsor_inquiries (name, email, organization, message) values ($1, $2, $3, $4)`,
    [input.name, input.email, input.organization, input.message],
  );
}

function iso(value: unknown): string | null {
  if (value == null) return null;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

export async function adminQueue() {
  const rows = await sql<Record<string, unknown>>(
    `select id, name, url, category, one_line, em_use_case, pricing, submitter_email, note, status, created_at
     from submissions where status = 'pending' order by created_at asc`,
  );
  return rows.map((row) => ({ ...row, id: num(row.id), created_at: iso(row.created_at) }));
}

export async function approveSubmission(id: number) {
  return transaction(async (query: Query) => {
    const rows = await query<Record<string, unknown>>(
      `select id, name, url, category, one_line, em_use_case, pricing, status from submissions where id = $1`,
      [id],
    );
    const submission = rows[0];
    if (!submission) return { error: "not_found" as const };
    if (submission.status === "approved") return { error: "already" as const };
    const url = String(submission.url);
    const existing = await query<{ slug: string }>(
      `select slug from entries where status = 'published' and lower(url) = lower($1) limit 1`,
      [url],
    );
    let slug = existing[0]?.slug;
    if (!slug) {
      const base = slugify(String(submission.name));
      slug = base;
      let n = 2;
      while ((await query(`select 1 from entries where slug = $1`, [slug])).length > 0) {
        slug = `${base.slice(0, 56)}-${n}`;
        n += 1;
      }
      const useCase = String(submission.em_use_case || "").trim();
      await query(
        `insert into entries (
           name, slug, url, one_line, category, em_use_cases, pricing, data_caution,
           em_specific, source_url, verified_date, kind, status
         ) values (
           $1, $2, $3, $4, $5, $6::jsonb, $7, $8,
           false, $3, current_date, 'submitted', 'published'
         )`,
        [
          clip(String(submission.name), 120),
          slug,
          url,
          clip(String(submission.one_line), 280),
          String(submission.category),
          JSON.stringify(useCase ? [useCase] : []),
          clip(String(submission.pricing || "Not provided"), 200) || "Not provided",
          "This listing was submitted by a visitor and approved for the directory. It has not been checked the same way as the original entries. Confirm what the vendor does with data before you upload plans or personal information.",
        ],
      );
    }
    await query(
      `update submissions set status = 'approved', reviewed_at = now() where id = $1`,
      [id],
    );
    return { slug };
  });
}

export async function adminStats() {
  const rows = await sql<Record<string, unknown>>(
    `select
       (select count(*) from entries where status = 'published') as entries,
       (select count(*) from prompts) as prompts,
       (select count(*) from submissions where status = 'pending') as pending_submissions,
       (select count(*) from signups) as signups,
       (select count(*) from pageviews) as pageviews_all_time,
       (select count(*) from pageviews
         where created_at >= (date_trunc('month', now() at time zone 'utc') at time zone 'utc')
       ) as pageviews_this_month,
       (select count(*) from sponsor_clicks
         where created_at >= (date_trunc('month', now() at time zone 'utc') at time zone 'utc')
       ) as sponsor_clicks_this_month,
       (select count(*) from sponsor_inquiries) as sponsor_inquiries,
       (select count(*) from zero_result_searches
         where created_at > now() - interval '30 days') as zero_result_searches_30d,
       (select count(*) from usage_events where name = 'aar_export') as aar_exports,
       (select count(*) from usage_events
         where name = 'aar_export'
           and created_at >= (date_trunc('month', now() at time zone 'utc') at time zone 'utc')
       ) as aar_exports_this_month`,
  );
  const row = rows[0] ?? {};
  return {
    entries: num(row.entries),
    prompts: num(row.prompts),
    pending_submissions: num(row.pending_submissions),
    signups: num(row.signups),
    pageviews_all_time: num(row.pageviews_all_time),
    pageviews_this_month: num(row.pageviews_this_month),
    sponsor_clicks_this_month: num(row.sponsor_clicks_this_month),
    sponsor_inquiries: num(row.sponsor_inquiries),
    zero_result_searches_30d: num(row.zero_result_searches_30d),
    aar_exports: num(row.aar_exports),
    aar_exports_this_month: num(row.aar_exports_this_month),
  };
}

export async function adminSearches() {
  const rows = await sql<Record<string, unknown>>(
    `select query, count(*) as times, max(created_at) as last_seen
     from zero_result_searches
     group by query
     order by max(created_at) desc
     limit 100`,
  );
  return rows.map((row) => ({
    query: String(row.query),
    times: num(row.times),
    last_seen: iso(row.last_seen),
  }));
}

export async function adminSponsors() {
  const [weeks, clicks, inquiries] = await Promise.all([
    sql<Record<string, unknown>>(
      `select id, week_start, sponsor_name, slug, destination_url, status, created_at
       from sponsor_weeks order by week_start desc limit 52`,
    ),
    sql<Record<string, unknown>>(
      `select slug, count(*) as clicks from sponsor_clicks group by slug order by count(*) desc`,
    ),
    sql<Record<string, unknown>>(
      `select id, name, email, organization, message, created_at
       from sponsor_inquiries order by created_at desc limit 100`,
    ),
  ]);
  return {
    weeks: weeks.map((row) => ({
      ...row,
      id: num(row.id),
      week_start: asDate(row.week_start),
      created_at: iso(row.created_at),
    })),
    clicks: clicks.map((row) => ({ slug: String(row.slug), clicks: num(row.clicks) })),
    inquiries: inquiries.map((row) => ({
      id: num(row.id),
      name: String(row.name),
      email: String(row.email),
      organization: String(row.organization ?? ""),
      message: String(row.message),
      created_at: iso(row.created_at),
    })),
  };
}

export async function saveSponsorWeek(input: {
  weekStart: string;
  sponsorName: string | null;
  slug: string | null;
  destinationUrl: string | null;
  status: "open" | "booked";
}) {
  const rows = await sql<Record<string, unknown>>(
    `insert into sponsor_weeks (week_start, sponsor_name, slug, destination_url, status)
     values ($1, $2, $3, $4, $5)
     on conflict (week_start) do update set
       sponsor_name = excluded.sponsor_name,
       slug = excluded.slug,
       destination_url = excluded.destination_url,
       status = excluded.status
     returning id, week_start, sponsor_name, slug, destination_url, status`,
    [input.weekStart, input.sponsorName, input.slug, input.destinationUrl, input.status],
  );
  const row = rows[0];
  return row
    ? { ...row, id: num(row.id), week_start: asDate(row.week_start) }
    : null;
}

export async function safePage<T>(path: string, fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    await logError("page query failed", path, error instanceof Error ? error.name : "error");
    return fallback;
  }
}
