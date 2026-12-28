import { JsonLd } from "@/components/JsonLd";
import { SearchForm } from "@/components/SearchForm";
import { ToolGroups } from "@/components/ToolGroups";
import { CATEGORIES } from "@/lib/categories";
import { listEntries } from "@/lib/queries";
import { absoluteUrl, HOME_DESCRIPTION, HOME_TITLE, pageMetadata } from "@/lib/seo";
import { DISCLAIMER, siteUrl } from "@/lib/site";
import Link from "next/link";

export const metadata = pageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: "/",
  absolute: true,
});

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const entries = await listEntries();
  const specific = entries.filter((entry) => entry.em_specific);
  const general = entries.filter((entry) => !entry.em_specific);
  const base = siteUrl();
  return (
    <main id="content" className="wrap">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": `${base}/#website`,
              name: "EM AI Tools",
              url: `${base}/`,
              description: HOME_DESCRIPTION,
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate: `${base}/search?q={search_term_string}`,
                },
                "query-input": "required name=search_term_string",
              },
            },
            {
              "@type": "CollectionPage",
              "@id": `${base}/#directory`,
              url: `${base}/`,
              name: HOME_TITLE,
              description: HOME_DESCRIPTION,
              isPartOf: { "@id": `${base}/#website` },
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: entries.length,
                itemListElement: entries.map((entry, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: entry.name,
                  url: absoluteUrl(`/tools/${entry.slug}`),
                  description: entry.one_line,
                })),
              },
            },
          ],
        }}
      />
      <p className="kicker">Directory</p>
      <h1>EM AI Tools</h1>
      <p className="lede">
        AI tools and ready-to-use <Link href="/prompts">prompts</Link> for emergency management planners,
        coordinators, and EOC staff, plus a free{" "}
        <Link href="/tools/aar-builder">HSEEP after-action report builder</Link>.
      </p>
      <p className="disclaimer-inline">{DISCLAIMER}</p>
      {params.error === "email" ? (
        <p className="notice error">Use a real email address. Test and throwaway addresses are not added.</p>
      ) : null}
      {params.error === "rate" ? (
        <p className="notice error">Too many signups from this network. Try again later.</p>
      ) : null}
      <SearchForm />
      <section className="aar-promo">
        <div>
          <p className="kicker">On this site</p>
          <h2>HSEEP after-action report builder</h2>
          <p>A free AAR/IP form. It runs in your browser and nothing you type is uploaded.</p>
        </div>
        <Link className="button" href="/tools/aar-builder">
          Start your AAR
        </Link>
      </section>
      <p className="chip-label" id="category-jump">Jump to a category</p>
      <nav className="cats" aria-labelledby="category-jump">
        {CATEGORIES.map((category) => {
          const count = entries.filter((entry) => entry.category === category.name).length;
          return (
            <Link key={category.slug} href={`/category/${category.slug}`}>
              {category.name}
              {count ? ` (${count})` : ""}
            </Link>
          );
        })}
      </nav>
      <ToolGroups
        title="Built for emergency management"
        intro={`${specific.length} tools made for this work.`}
        entries={specific}
      />
      <ToolGroups
        title="Also used in this work"
        intro="General-purpose tools. The use cases are how emergency managers use them."
        entries={general}
      />
    </main>
  );
}
