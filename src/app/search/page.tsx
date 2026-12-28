import { SearchForm } from "@/components/SearchForm";
import { ToolCard } from "@/components/ToolCard";
import { recordZeroSearch, searchAll } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";

export const metadata = pageMetadata({
  title: "Search AI tools for emergency managers",
  description: "Search the EM AI Tools directory of AI tools and prompts for emergency managers.",
  path: "/search",
  index: false,
});

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 120);
  const { entries, prompts } = query.length >= 2 ? await searchAll(query) : { entries: [], prompts: [] };
  if (query.length >= 2 && entries.length === 0 && prompts.length === 0) {
    await recordZeroSearch(query);
  }
  return (
    <main id="content" className="wrap">
      <h1>Search</h1>
      <SearchForm query={query} />
      {query.length < 2 ? <p>Type at least two characters. Try a tool, a task, or a hazard.</p> : null}
      {query.length >= 2 && entries.length === 0 && prompts.length === 0 ? (
        <p>
          Nothing matched “{query}”. Try a shorter word, or <Link href="/submit">submit a tool</Link> if you know of
          one.
        </p>
      ) : null}
      {entries.length > 0 ? (
        <section className="section-block">
          <h2>Tools</h2>
          <div className="grid">
            {entries.map((entry) => (
              <ToolCard key={entry.slug} entry={entry} />
            ))}
          </div>
        </section>
      ) : null}
      {prompts.length > 0 ? (
        <section className="section-block">
          <h2>Prompts</h2>
          <ul>
            {prompts.map((prompt) => (
              <li key={prompt.slug}>
                <Link href={`/prompts#${prompt.slug}`}>{prompt.title}</Link>
                <span className="help"> — {prompt.category}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
