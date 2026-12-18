import { CopyButton } from "@/components/CopyButton";
import { CATEGORIES } from "@/lib/categories";
import { listPrompts } from "@/lib/queries";
import { PII_NOTICE } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Prompt library",
  description: "Prompts for emergency management plans, exercises, alerts, reports, and grants.",
  alternates: { canonical: "/prompts" },
  openGraph: { url: "/prompts" },
};

export default async function PromptsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category: categorySlug } = await searchParams;
  const category = CATEGORIES.find((item) => item.slug === categorySlug);
  const prompts = (await listPrompts()).filter((prompt) => !category || prompt.category === category.name);
  return (
    <main id="content" className="wrap">
      <p className="kicker">Prompts</p>
      <h1>Prompt library</h1>
      <p className="lede">{PII_NOTICE}</p>
      <p className="chip-label" id="prompt-category-jump">Jump to a category</p>
      <nav className="cats" aria-labelledby="prompt-category-jump">
        <Link href="/prompts" aria-current={!category ? "page" : undefined}>
          All
        </Link>
        {CATEGORIES.map((item) => (
          <Link
            key={item.slug}
            href={`/prompts?category=${item.slug}`}
            aria-current={category?.slug === item.slug ? "page" : undefined}
          >
            {item.name}
          </Link>
        ))}
      </nav>
      <div className="section-stack">
        {prompts.map((prompt) => (
          <section className="section-block" key={prompt.slug}>
            <article className="prompt" id={prompt.slug}>
              <div className="prompt-head">
                <div>
                  <p className="card-meta">{prompt.category}</p>
                  <h2 style={{ marginTop: 0 }}>{prompt.title}</h2>
                </div>
                <CopyButton text={prompt.prompt_text} />
              </div>
              <p>
                <strong>Tip. </strong>
                {prompt.tip}
              </p>
              <pre>{prompt.prompt_text}</pre>
            </article>
          </section>
        ))}
      </div>
    </main>
  );
}
