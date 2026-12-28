import { cheatGroups, loadCheatPrompts } from "@/lib/cheat-sheet";
import { buildCheatSheetPdf } from "@/lib/cheat-sheet-pdf";

export const dynamic = "force-dynamic";

export async function GET() {
  const prompts = await loadCheatPrompts();
  const pdf = await buildCheatSheetPdf(cheatGroups(prompts));
  return new Response(Buffer.from(pdf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": 'attachment; filename="em-ai-prompt-cheat-sheet.pdf"',
      "cache-control": "public, max-age=3600",
    },
  });
}
