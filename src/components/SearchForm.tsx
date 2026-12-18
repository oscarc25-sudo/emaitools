export function SearchForm({ query = "" }: { query?: string }) {
  return (
    <form className="search" action="/search" method="get" role="search">
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={query}
        placeholder="Search tools and tasks"
        maxLength={120}
        aria-label="Search tools and tasks"
      />
      <button type="submit">Search</button>
    </form>
  );
}
