import { CopyButton } from "@/components/CopyButton";
import { JsonLd } from "@/components/JsonLd";
import { CATEGORIES } from "@/lib/categories";
import { listPrompts } from "@/lib/queries";
import { absoluteUrl, pageMetadata, PROMPTS_DESCRIPTION, PROMPTS_TITLE } from "@/lib/seo";
import { PII_NOTICE } from "@/lib/site";
import Link from "next/link";

export const metadata = pageMetadata({
  title: PROMPTS_TITLE,
  description: PROMPTS_DESCRIPTION,
  path: "/prompts",
});

export default async function PromptsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category: categorySlug } = await searchParams;
  const category = CATEGORIES.find((item) => item.slug === categorySlug);
  const prompts = (await listPrompts()).filter((prompt) => !category || prompt.category === category.name);
  const pageUrl = category ? absoluteUrl(`/prompts?category=${category.slug}`) : absoluteUrl("/prompts");
  return (
    <main id="content" className="wrap">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: category ? `${category.name} prompts for emergency managers` : PROMPTS_TITLE,
          description: PROMPTS_DESCRIPTION,
          url: pageUrl,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: prompts.length,
            itemListElement: prompts.map((prompt, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: prompt.title,
              url: absoluteUrl(`/prompts#${prompt.slug}`),
              description: prompt.tip,
            })),
          },
        }}
      />
      <p className="kicker">Prompts</p>
      <h1>{category ? `${category.name} prompts` : "Prompt library"}</h1>
      <p className="lede">{PII_NOTICE}</p>
      <p>
        <Link href="/tools/aar-builder">Free HSEEP AAR builder</Link>
        {" · "}
        <Link href="/prompts/cheat-sheet">1-page cheat sheet</Link>
      </p>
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
