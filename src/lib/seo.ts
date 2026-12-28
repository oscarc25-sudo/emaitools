import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";

export const HOME_TITLE = "EM AI Tools | AI directory and free HSEEP AAR/IP builder";
export const HOME_DESCRIPTION =
  "Directory of AI tools and prompts for emergency managers, plus a free browser-only HSEEP After-Action Report (AAR/IP) builder.";

export const AAR_TITLE = "Free HSEEP After-Action Report (AAR/IP) template and builder";
export const AAR_DESCRIPTION =
  "Free HSEEP after-action report and improvement plan template. Build an AAR/IP in your browser. Drafts stay on your device and nothing you type is uploaded.";

export const PROMPTS_TITLE = "AI prompts for emergency managers";
export const PROMPTS_DESCRIPTION =
  "Copy-ready AI prompts for emergency operations plans, HSEEP exercises, after-action reports, public alerts, SITREPs, grants, and damage assessment.";

export const CHEAT_TITLE = "EM AI Prompt Cheat Sheet";
export const CHEAT_DESCRIPTION =
  "One-page cheat sheet of 15 AI prompts for emergency managers, covering plans, exercises, AARs, alerts, SITREPs, grants, and recovery.";

export function toolTitle(name: string): string {
  return `${name} for emergency managers`;
}

export function categoryTitle(name: string): string {
  return `${name}: AI tools for emergency managers`;
}

export function categoryDescription(blurb: string): string {
  return `${blurb} AI tools and prompts for emergency managers.`;
}

export function absoluteUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pageMetadata({
  title,
  description,
  path,
  absolute = false,
  index = true,
  follow = true,
}: {
  title: string;
  description: string;
  path: string;
  absolute?: boolean;
  index?: boolean;
  follow?: boolean;
}): Metadata {
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    robots: { index, follow },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "EM AI Tools",
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}
