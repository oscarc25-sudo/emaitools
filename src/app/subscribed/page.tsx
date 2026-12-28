import { pageMetadata } from "@/lib/seo";
import Link from "next/link";

export const metadata = pageMetadata({
  title: "You're signed up",
  description: "Download the free 1-page EM AI Prompt Cheat Sheet.",
  path: "/subscribed",
  index: false,
  follow: false,
});

export default async function SubscribedPage({
  searchParams,
}: {
  searchParams: Promise<{ already?: string }>;
}) {
  const { already } = await searchParams;
  return (
    <main id="content" className="wrap">
      <h1>{already ? "This address is already on the list" : "You're signed up"}</h1>
      <p>
        {already
          ? "This address is already signed up. The cheat sheet is still here."
          : "Your free 1-page EM AI Prompt Cheat Sheet is ready."}
      </p>
      <div className="button-row">
        <a className="button" href="/prompts/cheat-sheet.pdf">
          Download the PDF
        </a>
        <Link className="button secondary" href="/prompts/cheat-sheet">
          Open the printable page
        </Link>
      </div>
      <p>We will use this address for occasional notes about tools and prompts.</p>
      <p>
        <Link href="/">Back to the directory</Link>
      </p>
    </main>
  );
}
