import { writeFile } from "node:fs/promises";
import { Packer } from "docx";
import { buildAarDocument } from "../src/lib/aar-docx";
import { emptyDraft, type AarDraft } from "../src/lib/hseep";

const draft: AarDraft = emptyDraft();
draft.overview = {
  name: "Sample County Winter Storm Tabletop",
  dates: "February 12, 2026",
  scope:
    "Four-hour discussion-based tabletop at the Sample County EOC. No field play. Players talked through warning, sheltering, and road clearance.",
  missionAreas: ["Response", "Mitigation"],
  coreCapabilities: [
    "Public Information and Warning",
    "Operational Coordination",
    "Mass Care Services",
    "Situational Assessment",
  ],
  threatHazard: "Winter storm",
  scenario:
    "A fictional winter storm closes two state routes and cuts power at a shelter. This is a sample, not a description of a real incident.",
  sponsor: "Sample County Emergency Management",
  participatingOrganizations:
    "Sample County Emergency Management\nSample County Public Works\nSample County Sheriff's Office\nSample County Health Department\nShelter partner liaison",
  pointOfContact: "Exercise director, Sample County Emergency Management",
};
draft.objectives = [
  {
    id: "obj-briefing",
    objective: "Coordinate a shift-change briefing within 30 minutes of the decision to open the EOC.",
    coreCapabilities: ["Operational Coordination", "Situational Assessment"],
    rating: "S",
    strengths: "The EOC lead assigned a scribe before the first inject.\nPlayers used role titles instead of personal names.",
    improvements: [
      {
        id: "afi-briefing",
        observation: "The incoming shift did not receive a written list of open requests.",
        reference: "Sample County EOC SOP, shift-change checklist",
        analysis: "Briefings were verbal only, so a request for road barricades was dropped between shifts.",
        recommendations: "Add a one-page open-request list to the shift-change checklist.",
      },
    ],
  },
  {
    id: "obj-alert",
    objective: "Draft a plain-language shelter announcement for the public.",
    coreCapabilities: ["Public Information and Warning", "Mass Care Services"],
    rating: "M",
    strengths: "The draft said what to do and named a public information phone line.",
    improvements: [
      {
        id: "afi-alert",
        observation: "The first draft used the abbreviation 'EOC' and did not say who should go to the shelter.",
        reference: "Agency public warning checklist",
        analysis: "Players treated the message as an internal note. A reviewer had to rewrite it before it was clear to the public.",
        recommendations: "Require a plain-language check before an alert is called final.",
      },
    ],
  },
];
draft.plan = [
  {
    id: "ip-1",
    coreCapability: "Operational Coordination",
    issue: "Open requests were not written down at shift change.",
    correctiveAction: "Add an open-request list to the EOC shift-change checklist and use it in the next discussion-based exercise.",
    capabilityElement: "Planning",
    organization: "Sample County Emergency Management",
    poc: "Planning lead",
    startDate: "2026-02-20",
    completionDate: "2026-04-30",
  },
  {
    id: "ip-2",
    coreCapability: "Public Information and Warning",
    issue: "The shelter announcement was not in plain language.",
    correctiveAction: "Adopt a short plain-language check for public messages and practice it in the next exercise.",
    capabilityElement: "Training",
    organization: "Sample County Emergency Management",
    poc: "Public information officer",
    startDate: "2026-02-20",
    completionDate: "2026-05-15",
  },
];
draft.appendix = {
  feedback: "Participants asked for a shorter briefing template. Several said the map inject was useful.",
  acronyms: [
    { id: "a1", acronym: "AAR", meaning: "After-action report" },
    { id: "a2", acronym: "EOC", meaning: "Emergency operations center" },
    { id: "a3", acronym: "HSEEP", meaning: "Homeland Security Exercise and Evaluation Program" },
    { id: "a4", acronym: "IP", meaning: "Improvement plan" },
  ],
};

async function main() {
  const out = process.argv[2] || "/tmp/sample-hseep-aar.docx";
  const buffer = await Packer.toBuffer(buildAarDocument(draft));
  await writeFile(out, buffer);
  console.log(`wrote ${out} (${buffer.length} bytes)`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
