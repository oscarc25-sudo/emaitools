import { PrintButton } from "@/components/PrintButton";
import { JsonLd } from "@/components/JsonLd";
import { cheatGroups, loadCheatPrompts } from "@/lib/cheat-sheet";
import { absoluteUrl, CHEAT_DESCRIPTION, CHEAT_TITLE, pageMetadata } from "@/lib/seo";
import { PII_NOTICE } from "@/lib/site";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: CHEAT_TITLE,
  description: CHEAT_DESCRIPTION,
  path: "/prompts/cheat-sheet",
});

export default async function CheatSheetPage() {
  const prompts = await loadCheatPrompts();
  const groups = cheatGroups(prompts);
  const url = absoluteUrl("/prompts/cheat-sheet");
  return (
    <main id="content" className="wrap cheat-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "DigitalDocument",
          name: CHEAT_TITLE,
          description: CHEAT_DESCRIPTION,
          url,
          encoding: {
            "@type": "MediaObject",
            contentUrl: absoluteUrl("/prompts/cheat-sheet.pdf"),
            encodingFormat: "application/pdf",
          },
          isAccessibleForFree: true,
        }}
      />
      <p className="kicker">Prompts</p>
      <h1>{CHEAT_TITLE}</h1>
      <p className="lede">
        {prompts.length} prompts for emergency managers, on one page. {PII_NOTICE}
      </p>
      <div className="button-row no-print">
        <a className="button" href="/prompts/cheat-sheet.pdf">
          Download PDF
        </a>
        <PrintButton />
        <Link className="button secondary" href="/prompts">
          Open the full prompts
        </Link>
      </div>
      <div className="cheat-sheet">
        {groups.map((group) => (
          <section className="cheat-group" key={group.category}>
            <h2>{group.category}</h2>
            <ul>
              {group.items.map((item) => (
                <li key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.line}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="fine">
        Not an official FEMA product. Full prompts, including the wording to copy, are on the{" "}
        <Link href="/prompts">prompt library</Link>. For the form itself, use the{" "}
        <Link href="/tools/aar-builder">free HSEEP AAR builder</Link>.
      </p>
    </main>
  );
}
