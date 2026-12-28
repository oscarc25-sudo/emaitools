import { JsonLd } from "@/components/JsonLd";
import { ToolCard } from "@/components/ToolCard";
import { categoryBySlug } from "@/lib/categories";
import { listEntriesByCategory, listPromptsByCategory } from "@/lib/queries";
import { absoluteUrl, categoryDescription, categoryTitle, pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) return { title: "Category" };
  return pageMetadata({
    title: categoryTitle(category.name),
    description: categoryDescription(category.blurb),
    path: `/category/${category.slug}`,
  });
}

export default async function CategoryPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) notFound();
  const [entries, prompts] = await Promise.all([
    listEntriesByCategory(category.name),
    listPromptsByCategory(category.name),
  ]);
  const pageUrl = absoluteUrl(`/category/${category.slug}`);
  const description = categoryDescription(category.blurb);
  return (
    <main id="content" className="wrap">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              name: categoryTitle(category.name),
              description,
              url: pageUrl,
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
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "EM AI Tools", item: absoluteUrl("/") },
                { "@type": "ListItem", position: 2, name: category.name, item: pageUrl },
              ],
            },
          ],
        }}
      />
      <p className="kicker">
        <Link href="/">Directory</Link>
      </p>
      <h1>{category.name}</h1>
      <p className="lede">{category.blurb}</p>
      {category.slug === "after-action-reports" ? (
        <section className="aar-promo">
          <div>
            <p className="kicker">On this site</p>
            <h2>HSEEP after-action report builder</h2>
            <p>Write the report in your browser. The draft is not uploaded.</p>
          </div>
          <Link className="button" href="/tools/aar-builder">
            Start your AAR
          </Link>
        </section>
      ) : null}
      <section className="section-block">
        <h2>Tools</h2>
        {entries.length === 0 ? (
          <p>No tools in this category yet.</p>
        ) : (
          <div className="grid">
            {entries.map((entry) => (
              <ToolCard key={entry.slug} entry={entry} />
            ))}
          </div>
        )}
      </section>
      <section className="section-block">
        <h2>Prompts</h2>
        {prompts.length === 0 ? (
          <p>No prompts in this category yet.</p>
        ) : (
          <ul>
            {prompts.map((prompt) => (
              <li key={prompt.slug}>
                <Link href={`/prompts#${prompt.slug}`}>{prompt.title}</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
