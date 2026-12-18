import Link from "next/link";

export default function NotFound() {
  return (
    <main id="content" className="wrap">
      <h1>Page not found</h1>
      <p>
        <Link href="/">Back to the directory</Link>
      </p>
    </main>
  );
}
