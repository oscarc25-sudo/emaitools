import { JsonLd } from "@/components/JsonLd";
import { CATEGORIES } from "@/lib/categories";
import { getEntry } from "@/lib/queries";
import { absoluteUrl, pageMetadata, toolTitle } from "@/lib/seo";
import { formatLongDate } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getEntry(slug);
  if (!entry) return { title: "Tool not found" };
  return pageMetadata({
    title: toolTitle(entry.name),
    description: entry.one_line,
    path: `/tools/${entry.slug}`,
  });
}

export default async function ToolPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  if (slug === "aar-builder") notFound();
  const entry = await getEntry(slug);
  if (!entry) notFound();
  const verified = entry.kind === "verified";
  const category = categorySlug(entry.category);
  const pageUrl = absoluteUrl(`/tools/${entry.slug}`);
  return (
    <main id="content" className="wrap">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              name: toolTitle(entry.name),
              description: entry.one_line,
              url: pageUrl,
              about: {
                "@type": "SoftwareApplication",
                name: entry.name,
                description: entry.one_line,
                url: entry.url,
                applicationCategory: entry.category,
                isAccessibleForFree: /^free\b/i.test(entry.pricing),
              },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "EM AI Tools", item: absoluteUrl("/") },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: entry.category,
                  item: absoluteUrl(`/category/${category}`),
                },
                { "@type": "ListItem", position: 3, name: entry.name, item: pageUrl },
              ],
            },
          ],
        }}
      />
      <p className="kicker">
        <Link href={`/category/${category}`}>{entry.category}</Link>
      </p>
      <div className="tool-layout">
        <article>
          <div className="card-meta">
            {entry.em_specific ? <span className="badge">EM-specific</span> : null}
            {entry.kind === "submitted" ? <span className="badge">Submitted listing</span> : null}
          </div>
          <h1>{entry.name}</h1>
          <p className="lede">{entry.one_line}</p>
          {!entry.em_specific ? (
            <p className="help">
              General-purpose tool. The use cases below are ways emergency managers use it.
            </p>
          ) : null}
          <h2>How emergency managers use it</h2>
          {entry.em_use_cases.length > 0 ? (
            <ul className="uses">
              {entry.em_use_cases.map((use) => (
                <li key={use}>{use}</li>
              ))}
            </ul>
          ) : (
            <p>No use cases were provided.</p>
          )}
          <p style={{ marginTop: "1.2rem" }}>
            <a href={entry.url} rel="noopener noreferrer">
              Visit {entry.name}
            </a>
          </p>
          <p className="related">
            <Link href={`/category/${category}`}>More {entry.category} tools</Link>
            {" · "}
            <Link href={`/prompts?category=${category}`}>Prompts</Link>
            {" · "}
            <Link href="/tools/aar-builder">Free HSEEP AAR builder</Link>
          </p>
        </article>
        <aside className="panel">
          <dl className="facts">
            <div>
              <dt>Pricing</dt>
              <dd>{entry.pricing}</dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>
                <a href={entry.source_url} rel="noopener noreferrer">
                  {entry.source_url}
                </a>
              </dd>
            </div>
            <div>
              <dt>{verified ? "Verified" : "Listed"}</dt>
              <dd>{formatLongDate(entry.verified_date)}</dd>
            </div>
          </dl>
          <div className="caution" style={{ marginTop: "1rem" }}>
            <h2 style={{ fontSize: "1.05rem" }}>Data caution</h2>
            <p style={{ margin: 0 }}>{entry.data_caution}</p>
          </div>
        </aside>
      </div>
    </main>
  );
}

function categorySlug(name: string): string {
  return CATEGORIES.find((category) => category.name === name)?.slug ?? "";
}
