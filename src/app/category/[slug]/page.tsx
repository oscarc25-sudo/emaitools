import { ToolCard } from "@/components/ToolCard";
import { categoryBySlug } from "@/lib/categories";
import { listEntriesByCategory, listPromptsByCategory } from "@/lib/queries";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) return { title: "Category" };
  return {
    title: category.name,
    description: category.blurb,
    alternates: { canonical: `/category/${category.slug}` },
    openGraph: { url: `/category/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) notFound();
  const [entries, prompts] = await Promise.all([
    listEntriesByCategory(category.name),
    listPromptsByCategory(category.name),
  ]);
  return (
    <main id="content" className="wrap">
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
