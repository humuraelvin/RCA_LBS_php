"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { SearchX, Search } from "lucide-react";
import { BookCard } from "@/components/book-card";
import { Container, EmptyState, PageHeader, Skeleton } from "@/components/ui";
import { useStore } from "@/lib/store";
import { availableCopies } from "@/lib/utils";

type Sort = "title" | "author" | "newest" | "popular";

export default function CataloguePage() {
  const { state, hydrated } = useStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sort, setSort] = useState<Sort>("title");
  const q = useDeferredValue(query.trim().toLowerCase());

  const loanCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const l of state.loans) m.set(l.bookId, (m.get(l.bookId) ?? 0) + 1);
    return m;
  }, [state.loans]);

  const results = useMemo(() => {
    let list = state.books.map((b) => ({ book: b, available: availableCopies(b, state.loans) }));
    if (q) list = list.filter(({ book }) => `${book.title} ${book.author} ${book.isbn} ${book.publisher}`.toLowerCase().includes(q));
    if (category) list = list.filter(({ book }) => book.categoryId === category);
    if (onlyAvailable) list = list.filter(({ available }) => available > 0);
    const cmp: Record<Sort, (a: (typeof list)[number], b: (typeof list)[number]) => number> = {
      title: (a, b) => a.book.title.localeCompare(b.book.title),
      author: (a, b) => a.book.author.localeCompare(b.book.author),
      newest: (a, b) => b.book.addedAt.localeCompare(a.book.addedAt),
      popular: (a, b) => (loanCounts.get(b.book.id) ?? 0) - (loanCounts.get(a.book.id) ?? 0),
    };
    return [...list].sort(cmp[sort]);
  }, [state.books, state.loans, q, category, onlyAvailable, sort, loanCounts]);

  const categoryCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const b of state.books) m.set(b.categoryId, (m.get(b.categoryId) ?? 0) + 1);
    return m;
  }, [state.books]);

  return (
    <Container>
      <PageHeader eyebrow="Catalogue" title="Browse the shelves" body={`${state.books.length} titles across ${state.categories.length} sections. Search by title, author or ISBN.`} />

      <div className="mt-8 grid gap-3 md:grid-cols-[1fr_auto_auto]">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
          <input className="input pl-9" placeholder="Search titles, authors, ISBN…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search the catalogue" />
        </label>
        <label className="flex items-center gap-2 rounded-xl border border-line bg-cream px-3 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-[var(--oxblood)]" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} />
          Available now
        </label>
        <select className="input w-auto" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort by">
          <option value="title">Sort: Title A–Z</option>
          <option value="author">Sort: Author</option>
          <option value="newest">Sort: Recently added</option>
          <option value="popular">Sort: Most borrowed</option>
        </select>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button className="chip" aria-pressed={category === null} onClick={() => setCategory(null)}>
          All <span className="opacity-60">{state.books.length}</span>
        </button>
        {state.categories.map((c) => (
          <button key={c.id} className="chip" aria-pressed={category === c.id} onClick={() => setCategory(category === c.id ? null : c.id)}>
            {c.name} <span className="opacity-60">{categoryCounts.get(c.id) ?? 0}</span>
          </button>
        ))}
      </div>

      {!hydrated ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<SearchX className="h-5 w-5" />}
            title="No books match"
            body="Try a different spelling, clear the category filter, or include titles that are currently on loan."
            action={
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setQuery("");
                  setCategory(null);
                  setOnlyAvailable(false);
                }}
              >
                Clear filters
              </button>
            }
          />
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-ink-3">
            Showing {results.length} {results.length === 1 ? "title" : "titles"}
            {category ? ` in ${state.categories.find((c) => c.id === category)?.name}` : ""}
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {results.map(({ book, available }) => (
              <BookCard key={book.id} book={book} category={state.categories.find((c) => c.id === book.categoryId)} available={available} />
            ))}
          </div>
        </>
      )}
    </Container>
  );
}
