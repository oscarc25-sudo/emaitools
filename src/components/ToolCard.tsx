import type { Entry } from "@/lib/queries";
import Link from "next/link";

export function ToolCard({ entry }: { entry: Entry }) {
  return (
    <article className="card">
      <div className="card-meta">
        {entry.em_specific ? <span className="badge">EM-specific</span> : null}
        <span>{entry.category}</span>
      </div>
      <h3>
        <Link href={`/tools/${entry.slug}`}>{entry.name}</Link>
      </h3>
      <p>{entry.one_line}</p>
      <p className="price">{entry.pricing}</p>
    </article>
  );
}
