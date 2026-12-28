import { CATEGORIES } from "@/lib/categories";
import { listEntries, listPrompts } from "@/lib/queries";
import { AAR_DESCRIPTION, HOME_DESCRIPTION } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import seedEntries from "../../../data/seed-entries.json";
import seedPrompts from "../../../data/seed-prompts.json";

export const dynamic = "force-dynamic";

type ListedTool = { name: string; slug: string; one_line: string; category: string };
type ListedPrompt = { title: string; slug?: string; category: string; tip: string };

async function catalog(): Promise<{ tools: ListedTool[]; prompts: ListedPrompt[] }> {
  try {
    const [tools, prompts] = await Promise.all([listEntries(), listPrompts()]);
    if (tools.length > 0 && prompts.length > 0) return { tools, prompts };
  } catch {
    // The seed files keep /llms.txt available when the database is down.
  }
  return { tools: seedEntries, prompts: seedPrompts };
}

export async function GET() {
  const base = siteUrl();
  const { tools, prompts } = await catalog();
  const lines = [
    "# EM AI Tools",
    "",
    `> ${HOME_DESCRIPTION}`,
    "",
    "EM AI Tools is an independent directory for emergency management planners, coordinators, and EOC staff. Listings are not endorsements. Verify any tool against your agency's policies before you use it or upload data.",
    "",
    `The free HSEEP after-action report builder is a browser-only AAR/IP template. ${AAR_DESCRIPTION}`,
    "",
    "## Key pages",
    `- [Home](${base}/): AI tools and prompts for emergency managers, and the HSEEP AAR builder.`,
    `- [Free HSEEP After-Action Report (AAR/IP) template and builder](${base}/tools/aar-builder): Fill out an after-action report and improvement plan in the browser. Drafts are not uploaded.`,
    `- [Prompt library](${base}/prompts): ${prompts.length} copy-ready prompts for plans, exercises, after-action reports, alerts, SITREPs, grants, and recovery.`,
    `- [EM AI Prompt Cheat Sheet](${base}/prompts/cheat-sheet): One-page summary of those prompts, with a PDF at ${base}/prompts/cheat-sheet.pdf.`,
    `- [Submit a tool](${base}/submit): Suggest an AI tool. Submissions are reviewed before they are listed.`,
    ...CATEGORIES.map(
      (category) =>
        `- [${category.name}](${base}/category/${category.slug}): ${category.blurb}`,
    ),
    "",
    "## Tools",
    ...tools.map((tool) => `- [${tool.name}](${base}/tools/${tool.slug}): ${tool.one_line} (${tool.category})`),
    "",
    "## Prompts",
    ...prompts.map((prompt) => {
      const href = prompt.slug ? `${base}/prompts#${prompt.slug}` : `${base}/prompts`;
      return `- [${prompt.title}](${href}): ${prompt.tip} (${prompt.category})`;
    }),
    "",
    "## Notes",
    "- Do not paste sensitive information, personal data, or non-public operational details into an AI tool. Use placeholders.",
    "- The AAR builder is not an official FEMA product. It is based on publicly available HSEEP guidance.",
    "- Search the directory at " + `${base}/search?q={query}` + " with at least two characters.",
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
