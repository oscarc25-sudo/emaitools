import { readFile, writeFile } from "node:fs/promises";

const categories = [
  "Planning & Plans",
  "Exercises & Training",
  "After-Action Reports",
  "Public Alerts & Warnings",
  "Situational Awareness & GIS",
  "Grants & Funding",
  "Recovery & Damage Assessment",
  "Hazard & Weather",
  "General AI Assistants",
];

function sqlString(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function slugify(value) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  return slug || "prompt";
}

const entries = JSON.parse(await readFile("data/seed-entries.json", "utf8"));
const prompts = JSON.parse(await readFile("data/seed-prompts.json", "utf8"));

if (!Array.isArray(entries) || entries.length === 0) {
  throw new Error("seed entries missing");
}
if (!Array.isArray(prompts) || prompts.length === 0) {
  throw new Error("seed prompts missing");
}

const entrySlugs = new Set();
for (const entry of entries) {
  if (!categories.includes(entry.category)) {
    throw new Error(`Unknown tool category: ${entry.category}`);
  }
  if (entrySlugs.has(entry.slug)) throw new Error(`Duplicate slug ${entry.slug}`);
  entrySlugs.add(entry.slug);
  for (const key of [
    "name",
    "slug",
    "url",
    "one_line",
    "category",
    "em_use_cases",
    "pricing",
    "data_caution",
    "em_specific",
    "source_url",
    "verified_date",
  ]) {
    if (entry[key] === undefined || entry[key] === null || entry[key] === "") {
      throw new Error(`Entry ${entry.slug} missing ${key}`);
    }
  }
}

const promptSlugs = new Set();
const promptRows = prompts.map((prompt) => {
  if (!categories.includes(prompt.category)) {
    throw new Error(`Unknown prompt category: ${prompt.category}`);
  }
  let slug = slugify(prompt.title);
  let n = 2;
  while (promptSlugs.has(slug)) {
    slug = `${slugify(prompt.title).slice(0, 70)}-${n}`;
    n += 1;
  }
  promptSlugs.add(slug);
  return { ...prompt, slug };
});

const entryValues = entries
  .map((entry) => {
    return `(${[
      sqlString(entry.name),
      sqlString(entry.slug),
      sqlString(entry.url),
      sqlString(entry.one_line),
      sqlString(entry.category),
      `${sqlString(JSON.stringify(entry.em_use_cases))}::jsonb`,
      sqlString(entry.pricing),
      sqlString(entry.data_caution),
      entry.em_specific ? "true" : "false",
      sqlString(entry.source_url),
      sqlString(entry.verified_date),
      "'verified'",
      "'published'",
    ].join(", ")})`;
  })
  .join(",\n");

const promptValues = promptRows
  .map((prompt) => {
    return `(${[
      sqlString(prompt.title),
      sqlString(prompt.slug),
      sqlString(prompt.category),
      sqlString(prompt.prompt_text),
      sqlString(prompt.tip),
    ].join(", ")})`;
  })
  .join(",\n");

const sql = `-- Generated from data/seed-entries.json and data/seed-prompts.json.
-- Do not edit seed rows by hand. Change the JSON and run npm run seed-sql
-- before the migration has been applied anywhere.

create table if not exists entries (
  id serial primary key,
  name text not null,
  slug text not null unique,
  url text not null,
  one_line text not null,
  category text not null,
  em_use_cases jsonb not null,
  pricing text not null,
  data_caution text not null,
  em_specific boolean not null default false,
  source_url text not null,
  verified_date date not null,
  kind text not null default 'verified',
  status text not null default 'published',
  created_at timestamptz not null default now(),
  constraint entries_kind_check check (kind in ('verified', 'submitted')),
  constraint entries_status_check check (status in ('published', 'unpublished'))
);

create index if not exists entries_category_idx on entries (category);
create index if not exists entries_status_idx on entries (status);

create table if not exists prompts (
  id serial primary key,
  title text not null,
  slug text not null unique,
  category text not null,
  prompt_text text not null,
  tip text not null,
  created_at timestamptz not null default now()
);

create index if not exists prompts_category_idx on prompts (category);

create table if not exists submissions (
  id serial primary key,
  name text not null,
  url text not null,
  category text not null,
  one_line text not null,
  em_use_case text not null default '',
  pricing text not null default '',
  submitter_email text not null default '',
  note text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  constraint submissions_status_check check (status in ('pending', 'approved', 'rejected'))
);

create index if not exists submissions_status_idx on submissions (status, created_at desc);

create table if not exists signups (
  id serial primary key,
  email text not null unique,
  resend_status text not null default 'skipped',
  created_at timestamptz not null default now(),
  constraint signups_resend_status_check check (resend_status in ('skipped', 'added', 'failed'))
);

create table if not exists zero_result_searches (
  id serial primary key,
  query text not null,
  created_at timestamptz not null default now()
);

create index if not exists zero_result_searches_query_idx on zero_result_searches (query, created_at desc);

create table if not exists pageviews (
  id bigserial primary key,
  path text not null,
  created_at timestamptz not null default now()
);

create index if not exists pageviews_created_idx on pageviews (created_at);

create table if not exists sponsor_weeks (
  id serial primary key,
  week_start date not null unique,
  sponsor_name text,
  slug text,
  destination_url text,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  constraint sponsor_weeks_status_check check (status in ('open', 'booked'))
);

create table if not exists sponsor_clicks (
  id bigserial primary key,
  slug text not null,
  referrer text,
  created_at timestamptz not null default now()
);

create index if not exists sponsor_clicks_slug_idx on sponsor_clicks (slug, created_at desc);

create table if not exists sponsor_inquiries (
  id serial primary key,
  name text not null,
  email text not null,
  organization text not null default '',
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists errors (
  id bigserial primary key,
  message text not null,
  path text,
  detail text,
  created_at timestamptz not null default now()
);

create table if not exists usage_events (
  id bigserial primary key,
  name text not null,
  created_at timestamptz not null default now(),
  constraint usage_events_name_check check (name in ('aar_export'))
);

create index if not exists usage_events_name_idx on usage_events (name, created_at desc);

insert into entries (
  name, slug, url, one_line, category, em_use_cases, pricing, data_caution,
  em_specific, source_url, verified_date, kind, status
) values
${entryValues}
on conflict (slug) do nothing;

insert into prompts (title, slug, category, prompt_text, tip) values
${promptValues}
on conflict (slug) do nothing;
`;

await writeFile("migrations/001_init.sql", sql);
console.log(`wrote migrations/001_init.sql (${entries.length} tools, ${promptRows.length} prompts)`);
