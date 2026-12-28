import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { CheatGroup } from "@/lib/cheat-sheet";

const PAGE_W = 612;
const PAGE_H = 792;
const MARGIN_X = 36;
const MARGIN_TOP = 32;
const MARGIN_BOTTOM = 30;
const COLUMN_GAP = 18;

const ink = rgb(0.106, 0.098, 0.086);
const muted = rgb(0.306, 0.286, 0.259);
const accent = rgb(0.549, 0.184, 0.086);
const rule = rgb(0.78, 0.74, 0.68);

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= width) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [""];
}

function drawLines(
  page: PDFPage,
  lines: string[],
  x: number,
  y: number,
  font: PDFFont,
  size: number,
  leading: number,
  color: ReturnType<typeof rgb>,
): number {
  for (const line of lines) {
    page.drawText(line, { x, y: y - size, size, font, color });
    y -= leading;
  }
  return y;
}

export async function buildCheatSheetPdf(groups: CheatGroup[]): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle("EM AI Prompt Cheat Sheet");
  doc.setSubject("One-page cheat sheet of 15 prompts for emergency managers");
  doc.setCreator("EM AI Tools");
  doc.setProducer("EM AI Tools");
  const page = doc.addPage([PAGE_W, PAGE_H]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const colWidth = (PAGE_W - MARGIN_X * 2 - COLUMN_GAP) / 2;

  let y = PAGE_H - MARGIN_TOP;
  page.drawText("EM AI TOOLS", { x: MARGIN_X, y: y - 9, size: 9, font: bold, color: accent });
  y -= 22;
  page.drawText("EM AI Prompt Cheat Sheet", { x: MARGIN_X, y: y - 18, size: 18, font: bold, color: ink });
  y -= 26;
  const intro =
    "15 prompts for emergency managers. Do not paste personal or sensitive information. Use placeholders. Full prompts: emaitools.com/prompts";
  y = drawLines(page, wrap(intro, font, 9, PAGE_W - MARGIN_X * 2), MARGIN_X, y, font, 9, 12, muted);
  y -= 8;
  page.drawLine({
    start: { x: MARGIN_X, y },
    end: { x: PAGE_W - MARGIN_X, y },
    thickness: 1,
    color: accent,
  });
  const columnsTop = y - 14;
  const footerTop = MARGIN_BOTTOM + 18;

  const heights = groups.map((group) => groupHeight(group, bold, font, colWidth));
  const left: number[] = [];
  const right: number[] = [];
  let leftHeight = 0;
  let rightHeight = 0;
  heights.forEach((height, index) => {
    if (leftHeight <= rightHeight) {
      left.push(index);
      leftHeight += height;
    } else {
      right.push(index);
      rightHeight += height;
    }
  });

  drawColumn(page, left.map((index) => groups[index]), MARGIN_X, columnsTop, colWidth, bold, font, footerTop);
  drawColumn(
    page,
    right.map((index) => groups[index]),
    MARGIN_X + colWidth + COLUMN_GAP,
    columnsTop,
    colWidth,
    bold,
    font,
    footerTop,
  );

  page.drawLine({
    start: { x: MARGIN_X, y: MARGIN_BOTTOM + 16 },
    end: { x: PAGE_W - MARGIN_X, y: MARGIN_BOTTOM + 16 },
    thickness: 0.6,
    color: rule,
  });
  page.drawText("Not an official FEMA product. Verify the result before you publish it.  emaitools.com", {
    x: MARGIN_X,
    y: MARGIN_BOTTOM,
    size: 8,
    font,
    color: muted,
  });

  return doc.save();
}

function groupHeight(group: CheatGroup, bold: PDFFont, font: PDFFont, width: number): number {
  const cat = wrap(group.category.toUpperCase(), bold, 8, width);
  let height = cat.length * 11 + 4;
  for (const item of group.items) {
    height += wrap(item.title, bold, 9, width).length * 11.5;
    height += wrap(item.line, font, 8, width).length * 10.5;
    height += 8;
  }
  return height + 8;
}

function drawColumn(
  page: PDFPage,
  groups: CheatGroup[],
  x: number,
  startY: number,
  width: number,
  bold: PDFFont,
  font: PDFFont,
  floor: number,
) {
  let y = startY;
  for (const group of groups) {
    if (y < floor + 40) break;
    y = drawLines(page, wrap(group.category.toUpperCase(), bold, 8, width), x, y, bold, 8, 11, accent);
    y -= 3;
    for (const item of group.items) {
      y = drawLines(page, wrap(item.title, bold, 9, width), x, y, bold, 9, 11.5, ink);
      y = drawLines(page, wrap(item.line, font, 8, width), x, y, font, 8, 10.5, muted);
      y -= 8;
    }
    y -= 4;
  }
}
