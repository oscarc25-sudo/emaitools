import { compareCategory } from "@/lib/categories";
import { listPrompts, type Prompt } from "@/lib/queries";
import seedPrompts from "../../data/seed-prompts.json";

export type CheatPrompt = {
  title: string;
  category: string;
  line: string;
  tip: string;
};

const LINES: Record<string, string> = {
  "Draft an EOP annex outline":
    "Outline a CPG 101 annex with bracketed placeholders. Do not invent local facts.",
  "Gap-check a plan section against CPG 101":
    "List strengths, gaps, unclear roles, and fixes. Quote the sentence you comment on.",
  "Build a tabletop injects list (MSEL starter)":
    "Draft an HSEEP MSEL: time, from, to, inject, expected action, and objective.",
  "Write a tabletop scenario narrative":
    "Write a fictional 400-word scenario and end with 3 discussion questions.",
  "Hot-wash notes to HSEEP-style AAR":
    "Turn notes into an HSEEP AAR/IP. Mark anything missing as [needs input].",
  "Improvement plan tracker from an AAR":
    "Extract only stated corrective actions into a tracker with role and priority.",
  "Plain-language evacuation alert under 90 characters":
    "Write 5 alerts under 90 characters: what happened, what to do, where to learn more.",
  "Check an alert for plain language and completeness":
    "Check source, hazard, location, time, action, and expiration. Do not add facts.",
  "Translate and back-translate a public message":
    "Translate, back-translate into English, and flag phrases that may not carry.",
  "Draft a situation report (SITREP)":
    "Draft a short SITREP from given facts only. Mark missing items [unknown].",
  "Summarize overnight EOC logs":
    "Group a redacted log for shift change, with open items and pending requests.",
  "Decode a grant NOFO":
    "Pull eligibility, deadlines, documents, cost share, and scoring, each with a citation.",
  "Organize damage assessment field notes":
    "Table notes by area and damage category. Do not invent dollar amounts.",
  "Turn a forecast into planning triggers":
    "Build a timeline from the forecast text, and separate facts from suggestions.",
  "Plain-language summary of a long guidance document":
    "Give a 3-sentence overview, 5 key points, deadlines, and what it means for an EM office.",
};

export type CheatGroup = {
  category: string;
  items: CheatPrompt[];
};

export function cheatPromptsFrom(
  prompts: Array<Pick<Prompt, "title" | "category" | "tip"> & { prompt_text?: string }>,
): CheatPrompt[] {
  return prompts
    .map((prompt) => ({
      title: prompt.title,
      category: prompt.category,
      tip: prompt.tip,
      line: LINES[prompt.title] ?? prompt.tip,
    }))
    .sort((a, b) => compareCategory(a.category, b.category) || a.title.localeCompare(b.title));
}

export function cheatGroups(prompts: CheatPrompt[]): CheatGroup[] {
  const grouped = new Map<string, CheatPrompt[]>();
  for (const prompt of prompts) {
    const list = grouped.get(prompt.category) ?? [];
    list.push(prompt);
    grouped.set(prompt.category, list);
  }
  const names = [...grouped.keys()].sort((a, b) => compareCategory(a, b));
  return names.map((category) => ({ category, items: grouped.get(category) ?? [] }));
}

export async function loadCheatPrompts(): Promise<CheatPrompt[]> {
  try {
    const prompts = await listPrompts();
    if (prompts.length > 0) return cheatPromptsFrom(prompts);
  } catch {
    // Fall back to the seed list when the database is unavailable.
  }
  return cheatPromptsFrom(seedPrompts);
}
