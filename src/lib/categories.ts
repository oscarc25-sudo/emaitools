export const CATEGORIES = [
  {
    name: "Planning & Plans",
    slug: "planning-and-plans",
    blurb: "Plan writing, plan review, and evacuation planning.",
  },
  {
    name: "Exercises & Training",
    slug: "exercises-and-training",
    blurb: "Tabletops, scenarios, and exercise design.",
  },
  {
    name: "After-Action Reports",
    slug: "after-action-reports",
    blurb: "Hot washes, after-action reports, and improvement plans.",
  },
  {
    name: "Public Alerts & Warnings",
    slug: "public-alerts-and-warnings",
    blurb: "Public warnings, plain language, and translation.",
  },
  {
    name: "Situational Awareness & GIS",
    slug: "situational-awareness-and-gis",
    blurb: "Operational pictures, logs, maps, and common operating tools.",
  },
  {
    name: "Grants & Funding",
    slug: "grants-and-funding",
    blurb: "Notices of funding opportunity and grant applications.",
  },
  {
    name: "Recovery & Damage Assessment",
    slug: "recovery-and-damage-assessment",
    blurb: "Damage assessment notes and recovery paperwork.",
  },
  {
    name: "Hazard & Weather",
    slug: "hazard-and-weather",
    blurb: "Forecasts, floods, wildfire detection, and hazard monitoring.",
  },
  {
    name: "General AI Assistants",
    slug: "general-ai-assistants",
    blurb: "General-purpose assistants used for drafting, summary, and research.",
  },
] as const;

export type CategoryName = (typeof CATEGORIES)[number]["name"];

const order = new Map<string, number>(CATEGORIES.map((category, index) => [category.name, index]));

export function categoryBySlug(slug: string) {
  return CATEGORIES.find((category) => category.slug === slug) ?? null;
}

export function isCategoryName(value: string): value is CategoryName {
  return CATEGORIES.some((category) => category.name === value);
}

export function compareCategory(a: string, b: string): number {
  return (order.get(a) ?? 99) - (order.get(b) ?? 99);
}
