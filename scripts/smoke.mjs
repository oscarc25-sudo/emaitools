import { readFile } from "node:fs/promises";

const base = process.env.BASE_URL || "http://127.0.0.1:3000";
const token = (await readFile("/tmp/em-admin-token", "utf8")).trim();
const failures = [];

function check(name, condition, detail = "") {
  if (condition) {
    console.log(`ok  ${name}`);
  } else {
    failures.push(`${name}${detail ? `: ${detail}` : ""}`);
    console.log(`FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

async function get(path, init) {
  const response = await fetch(`${base}${path}`, { redirect: "manual", ...init });
  const text = await response.text();
  return { response, text, status: response.status };
}

const home = await get("/");
check("home 200", home.status === 200);
check("home has EM1", home.text.includes("EM1"));
check("home has Grammarly", home.text.includes("Grammarly"));
check("home has builder", home.text.includes("HSEEP after-action report builder"));
check("home has disclaimer", home.text.includes("Listings are not endorsements"));
check("home has placeholder sponsor", home.text.includes("Your tool here"));
check("home tool count", (home.text.match(/href="\/tools\//g) || []).length >= 38, String((home.text.match(/href="\/tools\//g) || []).length));
check("no owner name", !/oscar|celorio/i.test(home.text));

const tool = await get("/tools/em1");
check("tool 200", tool.status === 200);
check("tool use case", tool.text.includes("CPG 101"));
check("tool pricing", tool.text.includes("Contact sales"));
check("tool caution", tool.text.includes("closed circuit"));
check("tool badge", tool.text.includes("EM-specific"));
check("tool source", tool.text.includes("https://em1.com/"));
check("tool date", tool.text.includes("December 18, 2026"));

const prompts = await get("/prompts");
check("prompts pii", prompts.text.includes("Do not paste sensitive information"));
check("prompts copy", prompts.text.includes("Copy prompt"));
check("prompt text", prompts.text.includes("FEMA CPG 101"));

const aarCat = await get("/category/after-action-reports");
check("aar category empty tools", aarCat.text.includes("No tools in this category yet"));
check("aar category prompt", aarCat.text.includes("Hot-wash notes"));
check("aar category builder", aarCat.text.includes("/tools/aar-builder"));

const builder = await get("/tools/aar-builder");
check("builder note", builder.text.includes("Your data never leaves your device."));
check("builder disclaimer", builder.text.includes("Not an official FEMA product"));
check("builder no ai", builder.text.includes("No AI writing"));

const missing = await get("/search?q=zzzznotatool");
check("zero search", missing.status === 200 && missing.text.includes("Nothing matched"));

const junk = await get("/api/signup", {
  method: "POST",
  headers: { "content-type": "application/json", accept: "application/json" },
  body: JSON.stringify({ email: "test@test.com" }),
});
check("junk signup rejected", junk.status === 400, String(junk.status));

const signup = await get("/api/signup", {
  method: "POST",
  headers: { "content-type": "application/json", accept: "application/json" },
  body: JSON.stringify({ email: "planner@examplecounty.gov" }),
});
check("signup saved", signup.status === 200 && signup.text.includes('"ok":true'), signup.text.slice(0, 180));

const again = await get("/api/signup", {
  method: "POST",
  headers: { "content-type": "application/json", accept: "application/json" },
  body: JSON.stringify({ email: "planner@examplecounty.gov" }),
});
check("signup duplicate", again.status === 200 && again.text.includes('"already":true'), again.text.slice(0, 180));

const submit = await get("/api/submit", {
  method: "POST",
  headers: { "content-type": "application/json", accept: "application/json" },
  body: JSON.stringify({
    name: "Sample Flood Desk",
    url: "https://examplecounty.gov/flood-desk",
    category: "Hazard & Weather",
    one_line: "A sample submission used to test the review queue.",
    em_use_case: "Summarize a public flood advisory.",
    pricing: "Unknown",
  }),
});
check("submit accepted", submit.status === 200 && submit.text.includes('"ok":true'), submit.text.slice(0, 200));

const adminPaths = [
  ["/api/admin/queue", "GET"],
  ["/api/admin/stats", "GET"],
  ["/api/admin/searches", "GET"],
  ["/api/admin/sponsors", "GET"],
  ["/api/admin/approve", "POST"],
  ["/api/admin/sponsors", "POST"],
];
for (const [path, method] of adminPaths) {
  const denied = await get(path, { method, headers: { "content-type": "application/json" }, body: method === "POST" ? "{}" : undefined });
  check(`admin ${method} ${path} rejects missing token`, denied.status === 401, String(denied.status));
}
const bad = await get("/api/admin/stats", { headers: { authorization: "Bearer not-the-token" } });
check("admin rejects wrong token", bad.status === 401);

const auth = { authorization: `Bearer ${token}`, accept: "application/json" };
const queue = await get("/api/admin/queue", { headers: auth });
check("queue lists submission", queue.status === 200 && queue.text.includes("Sample Flood Desk"), queue.text.slice(0, 240));
const queued = JSON.parse(queue.text).submissions?.[0];
const approved = await get("/api/admin/approve", {
  method: "POST",
  headers: { ...auth, "content-type": "application/json" },
  body: JSON.stringify({ id: queued?.id }),
});
check("approve works", approved.status === 200 && approved.text.includes("sample-flood-desk"), approved.text.slice(0, 200));
const listed = await get("/tools/sample-flood-desk");
check("approved tool is live", listed.status === 200 && listed.text.includes("Submitted listing"), String(listed.status));

const searches = await get("/api/admin/searches", { headers: auth });
check("zero search logged", searches.text.includes("zzzznotatool"));

const inquiry = await get("/api/inquiries", {
  method: "POST",
  headers: { "content-type": "application/json", accept: "application/json" },
  body: JSON.stringify({
    name: "Casey Planner",
    email: "casey.planner@examplecounty.gov",
    organization: "Sample County",
    message: "We would like to ask about a sponsor week.",
  }),
});
check("inquiry saved", inquiry.status === 200, inquiry.text.slice(0, 160));

const sponsor = await get("/sponsor");
check("sponsor stats live", sponsor.text.includes(">1<") && sponsor.text.includes("Subscribers"), "count markup missing");

const go = await get("/go/your-tool-here");
check("go redirects", go.status === 302 && (go.response.headers.get("location") || "").includes("/sponsor"), go.response.headers.get("location") || "");

const view = await get("/api/pageview", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ path: "/tools/em1" }),
});
check("pageview accepted", view.status === 200);

const event = await get("/api/events", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ event: "aar_export", scenario: "UNIQUE_SENTINEL_SCENARIO_TEXT" }),
});
check("export count accepted", event.status === 200 && !event.text.includes("UNIQUE_SENTINEL"), event.text.slice(0, 160));

const stats = await get("/api/admin/stats", { headers: auth });
const statsBody = JSON.parse(stats.text);
check("stats signups", statsBody.signups >= 1, JSON.stringify(statsBody));
check("stats exports", statsBody.aar_exports >= 1, JSON.stringify(statsBody));
check("stats pageviews", statsBody.pageviews_all_time >= 1, JSON.stringify(statsBody));
check("stats pending cleared", statsBody.pending_submissions === 0, JSON.stringify(statsBody));

const sponsors = await get("/api/admin/sponsors", { headers: auth });
check("inquiry in admin", sponsors.text.includes("Casey Planner"));
check("click logged", sponsors.text.includes("your-tool-here"));

const booked = await get("/api/admin/sponsors", {
  method: "POST",
  headers: { ...auth, "content-type": "application/json" },
  body: JSON.stringify({
    week_start: "2026-12-14",
    status: "booked",
    sponsor_name: "Sample Sponsor",
    slug: "sample-sponsor",
    destination_url: "https://examplecounty.gov/sponsor",
  }),
});
check("sponsor week saved", booked.status === 200, booked.text.slice(0, 200));
const homeAfter = await get("/");
check("bar shows sponsor", homeAfter.text.includes("Sample Sponsor") && homeAfter.text.includes("/go/sample-sponsor"));

const robots = await get("/robots.txt");
check("robots", robots.text.includes("Sitemap:") && robots.text.includes("Disallow: /api/"));
const sitemap = await get("/sitemap.xml");
check("sitemap tool", sitemap.text.includes("/tools/em1"));
check("sitemap builder", sitemap.text.includes("/tools/aar-builder"));
check("sitemap category", sitemap.text.includes("/category/planning-and-plans"));

const badEvent = await get("/api/events", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ event: "something-else" }),
});
check("unknown event rejected", badEvent.status === 400);

if (failures.length) {
  console.log(`\n${failures.length} failed`);
  process.exit(1);
}
console.log("\nall checks passed");
