import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/categories";
import { listEntries } from "@/lib/queries";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const entries = await listEntries();
  const now = new Date();
  return [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/prompts`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/prompts/cheat-sheet`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/tools/aar-builder`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/submit`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${base}/sponsor`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    ...CATEGORIES.map((category) => ({
      url: `${base}/category/${category.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...entries.map((entry) => ({
      url: `${base}/tools/${entry.slug}`,
      lastModified: new Date(`${entry.verified_date}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
