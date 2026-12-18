# EM AI Tools

A directory of AI tools and prompts for emergency management work, plus a browser-only HSEEP After-Action Report / Improvement Plan builder.

Listings are not endorsements. The after-action builder follows the public HSEEP structure. It is not an official FEMA product.

## Vercel

Framework preset: Next.js. Build command: `npm run build`. Output is the Next.js default. No `vercel.json`.

Set `DATABASE_URL`, `ADMIN_TOKEN`, `RESEND_API_KEY`, `RESEND_AUDIENCE_ID`, and `SITE_URL` on the project. Attach `emaitools.com` in the project domains after the first deploy.

## Run locally

```bash
npm install
npm run dev
```

With no `DATABASE_URL`, the app uses a local Postgres-compatible database in `.pglite` and loads the seed migrations on first start. On Vercel, `DATABASE_URL` is required.

## Database

Use the Neon **pooled** connection string as `DATABASE_URL`. An optional direct string can be set as `DATABASE_URL_UNPOOLED` for the setup script.

`npm run build` applies pending migrations when `DATABASE_URL` is set. To apply them yourself, against an empty or already-seeded database:

```bash
DATABASE_URL="postgresql://…pooler…/neondb?sslmode=require" npm run db:setup
```

That command is safe to run again. It records applied files in `schema_migrations`, creates tables with `if not exists`, and inserts the 38 tools and 15 prompts with `on conflict do nothing`.

## Environment

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon pooled Postgres connection string. |
| `ADMIN_TOKEN` | Bearer token for `/api/admin/*`. Send `Authorization: Bearer <token>`. |
| `RESEND_API_KEY` | Optional. When set with an audience or segment id, signups are added there. |
| `RESEND_AUDIENCE_ID` | Resend audience id, or a segment id beginning with `seg_`. |
| `SITE_URL` | Public origin for canonical URLs, the sitemap, and Open Graph tags. Set to `https://emaitools.com`. |

Do not commit real values.

Signup, tool submission, and sponsor inquiries are limited per IP (5, 8, and 8 per hour). Signup checks the email and the honeypot field before any address is sent to Resend.

## Admin API

All routes require the bearer token. Requests without it return 401.

- `GET /api/admin/queue` — submissions waiting for review
- `POST /api/admin/approve` — body `{ "id": 1 }` publishes a submission
- `GET /api/admin/stats` — counts, including anonymous AAR Word exports
- `GET /api/admin/searches` — searches that returned nothing
- `GET /api/admin/sponsors` — sponsor weeks, click counts, and inquiries
- `POST /api/admin/sponsors` — book or clear a week

## AAR builder

`/tools/aar-builder` keeps the draft in the browser (`localStorage`) and can export a JSON draft or a Word file. The only server call is `POST /api/events` with `{ "event": "aar_export" }`, which increments a count and stores no report content.

## Content

Seed tools and prompts live in `data/`. Regenerate `migrations/001_init.sql` with `npm run seed-sql` only before that file has been applied to a database you still use.
