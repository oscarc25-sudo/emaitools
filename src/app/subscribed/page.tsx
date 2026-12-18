import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "You're signed up",
  robots: { index: false, follow: false },
};

export default async function SubscribedPage({
  searchParams,
}: {
  searchParams: Promise<{ already?: string }>;
}) {
  const { already } = await searchParams;
  return (
    <main id="content" className="wrap">
      <h1>{already ? "This address is already on the list" : "You're signed up"}</h1>
      <p>We will use this address for occasional notes about tools and prompts.</p>
      <p>
        <Link href="/">Back to the directory</Link>
      </p>
    </main>
  );
}
