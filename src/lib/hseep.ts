export const MISSION_AREAS = [
  "Prevention",
  "Protection",
  "Mitigation",
  "Response",
  "Recovery",
] as const;

export const CORE_CAPABILITIES = [
  { name: "Planning", group: "All mission areas" },
  { name: "Public Information and Warning", group: "All mission areas" },
  { name: "Operational Coordination", group: "All mission areas" },
  { name: "Forensics and Attribution", group: "Prevention" },
  { name: "Intelligence and Information Sharing", group: "Prevention, Protection" },
  { name: "Interdiction and Disruption", group: "Prevention, Protection" },
  { name: "Screening, Search, and Detection", group: "Prevention, Protection" },
  { name: "Access Control and Identity Verification", group: "Protection" },
  { name: "Cybersecurity", group: "Protection" },
  { name: "Physical Protective Measures", group: "Protection" },
  { name: "Risk Management for Protection Programs and Activities", group: "Protection" },
  { name: "Supply Chain Integrity and Security", group: "Protection" },
  { name: "Community Resilience", group: "Mitigation" },
  { name: "Long-term Vulnerability Reduction", group: "Mitigation" },
  { name: "Risk and Disaster Resilience Assessment", group: "Mitigation" },
  { name: "Threats and Hazards Identification", group: "Mitigation" },
  { name: "Critical Transportation", group: "Response" },
  { name: "Environmental Response/Health and Safety", group: "Response" },
  { name: "Fatality Management Services", group: "Response" },
  { name: "Fire Management and Suppression", group: "Response" },
  { name: "Infrastructure Systems", group: "Response, Recovery" },
  { name: "Logistics and Supply Chain Management", group: "Response" },
  { name: "Mass Care Services", group: "Response" },
  { name: "Mass Search and Rescue Operations", group: "Response" },
  { name: "On-Scene Security, Protection, and Law Enforcement", group: "Response" },
  { name: "Operational Communications", group: "Response" },
  { name: "Public Health, Healthcare, and Emergency Medical Services", group: "Response" },
  { name: "Situational Assessment", group: "Response" },
  { name: "Economic Recovery", group: "Recovery" },
  { name: "Health and Social Services", group: "Recovery" },
  { name: "Housing", group: "Recovery" },
  { name: "Natural and Cultural Resources", group: "Recovery" },
] as const;

export const CAPABILITY_NAMES = CORE_CAPABILITIES.map((item) => item.name);

export const CAPABILITY_GROUPS = [
  "All mission areas",
  "Prevention",
  "Prevention, Protection",
  "Protection",
  "Mitigation",
  "Response",
  "Response, Recovery",
  "Recovery",
] as const;

export const RATINGS = [
  {
    value: "P",
    label: "Performed without challenges",
    help: "The objective was met, and the activity did not create extra problems.",
  },
  {
    value: "S",
    label: "Performed with some challenges",
    help: "The objective was met, but the team saw ways to do it better.",
  },
  {
    value: "M",
    label: "Performed with major challenges",
    help: "The objective was met, but performance caused problems, extra risk, or did not follow plans or procedures.",
  },
  {
    value: "U",
    label: "Unable to be performed",
    help: "The objective was not met.",
  },
] as const;

export const CAPABILITY_ELEMENTS = [
  "Planning",
  "Organization",
  "Equipment",
  "Training",
  "Exercises",
] as const;

export type Rating = "" | (typeof RATINGS)[number]["value"];

export type AreaForImprovement = {
  id: string;
  observation: string;
  reference: string;
  analysis: string;
  recommendations: string;
};

export type ObjectiveBlock = {
  id: string;
  objective: string;
  coreCapabilities: string[];
  rating: Rating;
  strengths: string;
  improvements: AreaForImprovement[];
};

export type PlanRow = {
  id: string;
  coreCapability: string;
  issue: string;
  correctiveAction: string;
  capabilityElement: string;
  organization: string;
  poc: string;
  startDate: string;
  completionDate: string;
};

export type Acronym = { id: string; acronym: string; meaning: string };

export type AarDraft = {
  overview: {
    name: string;
    dates: string;
    scope: string;
    missionAreas: string[];
    coreCapabilities: string[];
    threatHazard: string;
    scenario: string;
    sponsor: string;
    participatingOrganizations: string;
    pointOfContact: string;
  };
  objectives: ObjectiveBlock[];
  plan: PlanRow[];
  appendix: {
    feedback: string;
    acronyms: Acronym[];
  };
};

export const AAR_STORAGE_KEY = "emaitools.aar-draft.v1";

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(16).slice(2)}`;
}

export function emptyImprovement(): AreaForImprovement {
  return { id: uid(), observation: "", reference: "", analysis: "", recommendations: "" };
}

export function emptyObjective(): ObjectiveBlock {
  return {
    id: uid(),
    objective: "",
    coreCapabilities: [],
    rating: "",
    strengths: "",
    improvements: [emptyImprovement()],
  };
}

export function emptyPlanRow(partial?: Partial<PlanRow>): PlanRow {
  return {
    id: uid(),
    coreCapability: "",
    issue: "",
    correctiveAction: "",
    capabilityElement: "",
    organization: "",
    poc: "",
    startDate: "",
    completionDate: "",
    ...partial,
  };
}

export function emptyDraft(): AarDraft {
  return {
    overview: {
      name: "",
      dates: "",
      scope: "",
      missionAreas: [],
      coreCapabilities: [],
      threatHazard: "",
      scenario: "",
      sponsor: "",
      participatingOrganizations: "",
      pointOfContact: "",
    },
    objectives: [emptyObjective()],
    plan: [emptyPlanRow()],
    appendix: { feedback: "", acronyms: [{ id: uid(), acronym: "", meaning: "" }] },
  };
}

function text(value: unknown, max = 20000): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function pickList(value: unknown, allowed: readonly string[], max = 40): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || !allowed.includes(item) || out.includes(item)) continue;
    out.push(item);
    if (out.length >= max) break;
  }
  return out;
}

function keepId(value: unknown): string {
  if (typeof value === "string" && /^[a-zA-Z0-9-]{8,80}$/.test(value)) return value;
  return uid();
}

export function ratingLabel(value: string): string {
  const found = RATINGS.find((item) => item.value === value);
  return found ? `${found.value} — ${found.label}` : "Not rated";
}

export function sanitizeDraft(value: unknown): AarDraft {
  const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const overviewIn =
    source.overview && typeof source.overview === "object"
      ? (source.overview as Record<string, unknown>)
      : {};
  const appendixIn =
    source.appendix && typeof source.appendix === "object"
      ? (source.appendix as Record<string, unknown>)
      : {};
  const objectivesIn = Array.isArray(source.objectives) ? source.objectives.slice(0, 40) : [];
  const planIn = Array.isArray(source.plan) ? source.plan.slice(0, 80) : [];
  const acronymsIn = Array.isArray(appendixIn.acronyms) ? appendixIn.acronyms.slice(0, 80) : [];

  return {
    overview: {
      name: text(overviewIn.name, 200),
      dates: text(overviewIn.dates, 120),
      scope: text(overviewIn.scope),
      missionAreas: pickList(overviewIn.missionAreas, MISSION_AREAS),
      coreCapabilities: pickList(overviewIn.coreCapabilities, CAPABILITY_NAMES),
      threatHazard: text(overviewIn.threatHazard, 300),
      scenario: text(overviewIn.scenario),
      sponsor: text(overviewIn.sponsor, 300),
      participatingOrganizations: text(overviewIn.participatingOrganizations),
      pointOfContact: text(overviewIn.pointOfContact, 500),
    },
    objectives: objectivesIn.map((item) => {
      const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      const improvements = Array.isArray(row.improvements) ? row.improvements.slice(0, 20) : [];
      const rating = RATINGS.some((option) => option.value === row.rating) ? (row.rating as Rating) : "";
      return {
        id: keepId(row.id),
        objective: text(row.objective, 2000),
        coreCapabilities: pickList(row.coreCapabilities, CAPABILITY_NAMES),
        rating,
        strengths: text(row.strengths),
        improvements: improvements.map((improvement) => {
          const area =
            improvement && typeof improvement === "object"
              ? (improvement as Record<string, unknown>)
              : {};
          return {
            id: keepId(area.id),
            observation: text(area.observation),
            reference: text(area.reference, 2000),
            analysis: text(area.analysis),
            recommendations: text(area.recommendations),
          };
        }),
      };
    }),
    plan: planIn.map((item) => {
      const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      const element = CAPABILITY_ELEMENTS.includes(row.capabilityElement as (typeof CAPABILITY_ELEMENTS)[number])
        ? String(row.capabilityElement)
        : "";
      return {
        id: keepId(row.id),
        coreCapability: CAPABILITY_NAMES.includes(row.coreCapability as (typeof CAPABILITY_NAMES)[number])
          ? String(row.coreCapability)
          : "",
        issue: text(row.issue, 2000),
        correctiveAction: text(row.correctiveAction, 2000),
        capabilityElement: element,
        organization: text(row.organization, 300),
        poc: text(row.poc, 300),
        startDate: text(row.startDate, 40),
        completionDate: text(row.completionDate, 40),
      };
    }),
    appendix: {
      feedback: text(appendixIn.feedback),
      acronyms: acronymsIn.map((item) => {
        const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
        return { id: keepId(row.id), acronym: text(row.acronym, 40), meaning: text(row.meaning, 200) };
      }),
    },
  };
}

export function lines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function fileBase(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return base || "aar-ip";
}
