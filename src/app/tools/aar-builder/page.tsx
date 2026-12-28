import { AarBuilderLoader } from "@/components/aar/AarBuilderLoader";
import { JsonLd } from "@/components/JsonLd";
import { AAR_FAQS } from "@/lib/aar-faq";
import { AAR_DESCRIPTION, AAR_TITLE, absoluteUrl, pageMetadata } from "@/lib/seo";
import { AAR_DISCLAIMER } from "@/lib/site";
import Link from "next/link";

export const metadata = pageMetadata({
  title: `${AAR_TITLE} | EM AI Tools`,
  description: AAR_DESCRIPTION,
  path: "/tools/aar-builder",
  absolute: true,
});

export default function AarBuilderPage() {
  const url = absoluteUrl("/tools/aar-builder");
  return (
    <main id="content" className="wrap builder-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              name: AAR_TITLE,
              url,
              description: AAR_DESCRIPTION,
              applicationCategory: "BusinessApplication",
              operatingSystem: "Web",
              browserRequirements: "Requires JavaScript. Runs in the browser.",
              isAccessibleForFree: true,
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            },
            {
              "@type": "FAQPage",
              url,
              mainEntity: AAR_FAQS.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: { "@type": "Answer", text: item.answer },
              })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "EM AI Tools", item: absoluteUrl("/") },
                { "@type": "ListItem", position: 2, name: AAR_TITLE, item: url },
              ],
            },
          ],
        }}
      />
      <p className="kicker">After-action reports</p>
      <h1>{AAR_TITLE}</h1>
      <p className="lede">
        A step-by-step form for an After-Action Report / Improvement Plan, following the public HSEEP structure.
        No AI writing in this version.
      </p>
      <p className="device-note" role="note">
        <strong>Your data never leaves your device.</strong> Drafts are saved only in this browser.
      </p>
      <AarBuilderLoader />
      <p className="fine">{AAR_DISCLAIMER}</p>
      <noscript>This builder needs JavaScript. It runs in your browser and does not upload the report.</noscript>
      <section className="section-block" aria-labelledby="aar-faq">
        <h2 id="aar-faq">Questions about this AAR template</h2>
        <div className="faq-list">
          {AAR_FAQS.map((item) => (
            <article key={item.question}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </article>
          ))}
        </div>
        <p className="related">
          <Link href="/prompts?category=after-action-reports">After-action prompts</Link>
          {" · "}
          <Link href="/category/after-action-reports">After-action tools</Link>
          {" · "}
          <Link href="/prompts">All prompts</Link>
        </p>
      </section>
    </main>
  );
}
