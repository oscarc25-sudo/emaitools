import { ToolCard } from "@/components/ToolCard";
import { CATEGORIES } from "@/lib/categories";
import type { Entry } from "@/lib/queries";

export function ToolGroups({
  entries,
  title,
  intro,
}: {
  entries: Entry[];
  title: string;
  intro?: string;
}) {
  const groups = CATEGORIES.map((category) => ({
    category,
    entries: entries.filter((entry) => entry.category === category.name),
  })).filter((group) => group.entries.length > 0);
  if (groups.length === 0) return null;
  return (
    <section className="section-stack">
      <h2 className="section-label">{title}</h2>
      {intro ? <p className="help">{intro}</p> : null}
      {groups.map((group) => (
        <div className="section-block" key={group.category.slug}>
          <h3>{group.category.name}</h3>
          <div className="grid">
            {group.entries.map((entry) => (
              <ToolCard key={entry.slug} entry={entry} />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
