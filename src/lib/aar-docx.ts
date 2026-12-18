import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  Packer,
  PageBreak,
  PageNumber,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
  type FileChild,
} from "docx";
import {
  lines,
  ratingLabel,
  type AarDraft,
} from "@/lib/hseep";
import { AAR_DISCLAIMER } from "@/lib/site";

const INK = "1C1915";
const MUTED = "5C564C";
const LINE = "D9D0C3";
const PAPER = "F6F3EC";
const HEADER_FILL = "1C1915";

const thin = { style: BorderStyle.SINGLE, size: 4, color: LINE };
const borders = { top: thin, bottom: thin, left: thin, right: thin };
const portraitWidth = 10800;
const landscapeWidth = 14400;

function run(text: string, options?: { bold?: boolean; size?: number; color?: string; italics?: boolean }) {
  return new TextRun({
    text,
    bold: options?.bold,
    italics: options?.italics,
    size: options?.size ?? 22,
    font: "Calibri",
    color: options?.color ?? INK,
  });
}

function para(
  text: string,
  options?: { bold?: boolean; italics?: boolean; size?: number; after?: number; before?: number; color?: string },
) {
  return new Paragraph({
    spacing: { before: options?.before ?? 0, after: options?.after ?? 120 },
    children: [
      run(text, {
        bold: options?.bold,
        italics: options?.italics,
        size: options?.size,
        color: options?.color,
      }),
    ],
  });
}

function heading(text: string, level: (typeof HeadingLevel)[keyof typeof HeadingLevel] = HeadingLevel.HEADING_1) {
  return new Paragraph({
    heading: level,
    spacing: { before: 280, after: 120 },
    children: [run(text, { bold: true, size: level === HeadingLevel.HEADING_1 ? 32 : 26 })],
  });
}

function blank(value: string): string {
  const trimmed = value.trim();
  return trimmed || "Not provided";
}

function cell(text: string, width: number, header = false) {
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    borders,
    margins: { top: 60, bottom: 60, left: 80, right: 80 },
    verticalAlign: VerticalAlign.TOP,
    shading: header ? { type: ShadingType.CLEAR, fill: HEADER_FILL } : undefined,
    children: [
      new Paragraph({
        children: [
          run(text || " ", {
            bold: header,
            size: header ? 15 : 16,
            color: header ? "F6F3EC" : INK,
          }),
        ],
      }),
    ],
  });
}

function overviewTable(rows: Array<[string, string]>) {
  const label = 2880;
  const value = portraitWidth - label;
  return new Table({
    width: { size: portraitWidth, type: WidthType.DXA },
    columnWidths: [label, value],
    rows: rows.map(
      ([name, content]) =>
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: label, type: WidthType.DXA },
              borders,
              shading: { type: ShadingType.CLEAR, fill: PAPER },
              margins: { top: 70, bottom: 70, left: 80, right: 80 },
              children: [new Paragraph({ children: [run(name, { bold: true, size: 20 })] })],
            }),
            new TableCell({
              width: { size: value, type: WidthType.DXA },
              borders,
              margins: { top: 70, bottom: 70, left: 80, right: 80 },
              children: blank(content)
                .split(/\r?\n/)
                .filter((line, index, all) => line.trim() || all.length === 1)
                .map(
                  (line, index) =>
                    new Paragraph({
                      spacing: { after: index === 0 ? 40 : 40 },
                      children: [run(line.trim() || "Not provided", { size: 20 })],
                    }),
                ),
            }),
          ],
        }),
    ),
  });
}

function bullet(text: string) {
  return new Paragraph({
    spacing: { after: 60 },
    indent: { left: 360, hanging: 180 },
    children: [run(`• ${text}`, { size: 21 })],
  });
}

const IP_WIDTHS = [1700, 2300, 2500, 1500, 1900, 1700, 1400, 1400];
const IP_HEADERS = [
  "Core capability",
  "Issue / area for improvement",
  "Corrective action",
  "Capability element",
  "Primary responsible organization",
  "Organization POC",
  "Start date",
  "Completion date",
];

function footer() {
  return new Footer({
    children: [
      new Paragraph({
        border: { top: { style: BorderStyle.SINGLE, size: 6, color: LINE, space: 8 } },
        spacing: { before: 80 },
        children: [
          run(`${AAR_DISCLAIMER}  `, { size: 15, italics: true, color: MUTED }),
          run("", { size: 15 }),
          new TextRun({ children: [PageNumber.CURRENT], font: "Calibri", size: 15, color: MUTED }),
          run(" / ", { size: 15, color: MUTED }),
          new TextRun({ children: [PageNumber.TOTAL_PAGES], font: "Calibri", size: 15, color: MUTED }),
        ],
      }),
    ],
  });
}

function header(draft: AarDraft) {
  const name = draft.overview.name.trim() || "Exercise";
  return new Header({
    children: [
      new Paragraph({
        border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: INK, space: 6 } },
        spacing: { after: 80 },
        children: [
          run("After-Action Report / Improvement Plan", { bold: true, size: 16 }),
          run(`  ·  ${name}`, { size: 16, color: MUTED }),
        ],
      }),
    ],
  });
}

export function buildAarDocument(draft: AarDraft): Document {
  const overview = draft.overview;
  const objectives = overview
    ? draft.objectives.map((item) => item.objective.trim()).filter(Boolean)
    : [];
  const narrative: FileChild[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 1600, after: 200 },
      children: [run("AFTER-ACTION REPORT / IMPROVEMENT PLAN", { bold: true, size: 36 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [run(blank(overview.name), { bold: true, size: 32 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [run(blank(overview.dates), { size: 24, color: MUTED })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [run(overview.sponsor.trim() ? overview.sponsor.trim() : "Sponsor not provided", { size: 22 })],
    }),
    para(
      "This report follows the public HSEEP After-Action Report / Improvement Plan structure: exercise overview, analysis of capabilities, and an improvement plan.",
      { size: 20, after: 200 },
    ),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 600 },
      children: [run(AAR_DISCLAIMER, { italics: true, size: 18, color: MUTED })],
    }),
    new Paragraph({ children: [new PageBreak()] }),
    heading("Exercise overview"),
    overviewTable([
      ["Exercise name", overview.name],
      ["Exercise dates", overview.dates],
      ["Scope", overview.scope],
      ["Mission area(s)", overview.missionAreas.join(", ")],
      ["Core capabilities", overview.coreCapabilities.join("\n")],
      ["Objectives", objectives.join("\n")],
      ["Threat or hazard", overview.threatHazard],
      ["Scenario", overview.scenario],
      ["Sponsor", overview.sponsor],
      ["Participating organizations", overview.participatingOrganizations],
      ["Point of contact", overview.pointOfContact],
    ]),
    heading("Analysis of capabilities"),
    para(
      "Ratings use the HSEEP scale. P: performed without challenges. S: performed with some challenges. M: performed with major challenges. U: unable to be performed.",
      { size: 20 },
    ),
  ];

  if (draft.objectives.length === 0) {
    narrative.push(para("No objectives were entered."));
  }

  draft.objectives.forEach((objective, index) => {
    narrative.push(
      heading(`Objective ${index + 1}`, HeadingLevel.HEADING_2),
      para(blank(objective.objective), { size: 22 }),
      para(`Core capability: ${objective.coreCapabilities.join("; ") || "Not provided"}`, { size: 21 }),
      para(`Performance rating: ${ratingLabel(objective.rating)}`, { bold: true, size: 21 }),
      para("Strengths", { bold: true, size: 22, before: 80 }),
    );
    const strengths = lines(objective.strengths);
    if (strengths.length === 0) narrative.push(para("Not provided"));
    strengths.forEach((item) => narrative.push(bullet(item)));
    narrative.push(para("Areas for improvement", { bold: true, size: 22, before: 80 }));
    if (objective.improvements.length === 0) narrative.push(para("Not provided"));
    objective.improvements.forEach((area, areaIndex) => {
      narrative.push(
        para(`Area for improvement ${areaIndex + 1}`, { bold: true, size: 22, before: 120 }),
        para(`Observation: ${blank(area.observation)}`, { size: 21 }),
        para(`Reference: ${blank(area.reference)}`, { size: 21 }),
        para(`Analysis: ${blank(area.analysis)}`, { size: 21 }),
        para("Recommendations", { bold: true, size: 21 }),
      );
      const recommendations = lines(area.recommendations);
      if (recommendations.length === 0) narrative.push(para("Not provided"));
      recommendations.forEach((item) => narrative.push(bullet(item)));
    });
  });

  const feedback = draft.appendix.feedback.trim();
  const acronyms = draft.appendix.acronyms.filter((item) => item.acronym.trim() || item.meaning.trim());
  if (feedback || acronyms.length > 0) {
    narrative.push(heading("Appendix"));
    if (feedback) {
      narrative.push(heading("Participant feedback summary", HeadingLevel.HEADING_2), para(feedback));
    }
    if (acronyms.length > 0) {
      narrative.push(heading("Acronyms", HeadingLevel.HEADING_2));
      acronyms.forEach((item) => {
        narrative.push(para(`${item.acronym.trim() || "—"}: ${item.meaning.trim() || "Not provided"}`, { size: 21 }));
      });
    }
  }

  narrative.push(para(AAR_DISCLAIMER, { italics: true, size: 18, before: 300 }));

  const planRows = [
    new TableRow({
      tableHeader: true,
      cantSplit: true,
      children: IP_HEADERS.map((label, index) => cell(label, IP_WIDTHS[index] ?? 1400, true)),
    }),
  ];
  const dataRows = draft.plan.filter((row) =>
    [row.coreCapability, row.issue, row.correctiveAction, row.organization, row.poc].some((value) => value.trim()),
  );
  const printable = dataRows.length > 0 ? dataRows : draft.plan.slice(0, 1);
  if (printable.length === 0) {
    planRows.push(
      new TableRow({
        children: IP_WIDTHS.map((width) => cell("Not provided", width)),
      }),
    );
  }
  printable.forEach((row) => {
    const values = [
      row.coreCapability,
      row.issue,
      row.correctiveAction,
      row.capabilityElement,
      row.organization,
      row.poc,
      row.startDate,
      row.completionDate,
    ];
    planRows.push(
      new TableRow({
        cantSplit: true,
        children: values.map((value, index) => cell(value.trim() || " ", IP_WIDTHS[index] ?? 1400)),
      }),
    );
  });

  const shared = {
    headers: { default: header(draft) },
    footers: { default: footer() },
  };

  return new Document({
    creator: "EM AI Tools",
    title: `${overview.name.trim() || "Exercise"} After-Action Report / Improvement Plan`,
    description: AAR_DISCLAIMER,
    sections: [
      {
        properties: {
          page: {
            margin: { top: 900, bottom: 900, left: 720, right: 720 },
            size: { width: 12240, height: 15840, orientation: PageOrientation.PORTRAIT },
          },
        },
        ...shared,
        children: narrative,
      },
      {
        properties: {
          page: {
            margin: { top: 720, bottom: 720, left: 720, right: 720 },
            size: { width: 15840, height: 12240, orientation: PageOrientation.LANDSCAPE },
          },
        },
        ...shared,
        children: [
          heading("Improvement plan"),
          para(
            "Capability elements are Planning, Organization, Equipment, Training, or Exercises.",
            { size: 20 },
          ),
          new Table({
            width: { size: landscapeWidth, type: WidthType.DXA },
            columnWidths: IP_WIDTHS,
            rows: planRows,
          }),
          para(AAR_DISCLAIMER, { italics: true, size: 16, before: 200 }),
        ],
      },
    ],
  });
}

export async function aarDocxBlob(draft: AarDraft): Promise<Blob> {
  return Packer.toBlob(buildAarDocument(draft));
}

export function docxFileName(draft: AarDraft): string {
  const base = draft.overview.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return `${base || "aar-ip"}-aar-ip.docx`;
}
