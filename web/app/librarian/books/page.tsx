"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { BookCover } from "@/components/book-cover";
import { LibrarianNav } from "@/components/librarian-nav";
import { Badge, Container, FlashMessage, PageHeader, Skeleton } from "@/components/ui";
import type { Flash } from "@/components/ui";
import { useLibrarian } from "@/lib/guards";
import { useStore } from "@/lib/store";
import type { Book } from "@/lib/types";
import { availableCopies } from "@/lib/utils";

type Draft = Omit<Book, "id" | "addedAt">;
const emptyDraft = (categoryId: string): Draft => ({ isbn: "", title: "", author: "", categoryId, year: new Date().getFullYear(), publisher: "", pages: 0, shelf: "", copies: 1, description: "" });

function BookForm({ initial, onSave, onClose, categories }: { initial: Draft; onSave: (d: Draft) => void; onClose: () => void; categories: { id: string; name: string }[] }) {
  const [d, setD] = useState<Draft>(initial);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const valid = d.title.trim() && d.author.trim() && d.copies >= 1 && d.isbn.trim();
  return (
    <form
      className="card p-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave({ ...d, title: d.title.trim(), author: d.author.trim(), isbn: d.isbn.trim() });
      }}
    >
      <div className="flex items-center justify-between">
        <p className="font-display text-lg font-semibold">{initial.title ? "Edit book" : "Add a book"}</p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close form">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2"><span className="label">Title</span><input className="input" value={d.title} onChange={(e) => set("title", e.target.value)} required /></label>
        <label><span className="label">Author</span><input className="input" value={d.author} onChange={(e) => set("author", e.target.value)} required /></label>
        <label><span className="label">ISBN</span><input className="input" value={d.isbn} onChange={(e) => set("isbn", e.target.value)} required /></label>
        <label>
          <span className="label">Category</span>
          <select className="input" value={d.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <label><span className="label">Publisher</span><input className="input" value={d.publisher} onChange={(e) => set("publisher", e.target.value)} /></label>
        <label><span className="label">Year</span><input className="input" type="number" min={1500} max={2100} value={d.year} onChange={(e) => set("year", Number(e.target.value))} /></label>
        <label><span className="label">Pages</span><input className="input" type="number" min={0} value={d.pages} onChange={(e) => set("pages", Number(e.target.value))} /></label>
        <label><span className="label">Shelf</span><input className="input" value={d.shelf} onChange={(e) => set("shelf", e.target.value)} placeholder="A1" /></label>
        <label><span className="label">Copies</span><input className="input" type="number" min={1} value={d.copies} onChange={(e) => set("copies", Math.max(1, Number(e.target.value)))} /></label>
        <label className="sm:col-span-2"><span className="label">Description</span><textarea className="input min-h-24" value={d.description} onChange={(e) => set("description", e.target.value)} /></label>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-forest" disabled={!valid}>Save book</button>
      </div>
    </form>
  );
}

function ManageBooks() {
  const ready = useLibrarian();
  const { state, addBook, updateBook, removeBook } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [flash, setFlash] = useState<Flash>(null);

  useEffect(() => {
    const e = params.get("edit");
    if (e) setEditing(e);
  }, [params]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return state.books.filter((b) => !s || `${b.title} ${b.author} ${b.isbn} ${b.shelf}`.toLowerCase().includes(s)).sort((a, b) => a.title.localeCompare(b.title));
  }, [state.books, q]);

  if (!ready) {
    return (
      <Container>
        <Skeleton className="h-10 w-72" />
        <Skeleton className="mt-8 h-96" />
      </Container>
    );
  }

  const editingBook = editing && editing !== "new" ? state.books.find((b) => b.id === editing) : null;
  const closeForm = () => {
    setEditing(null);
    if (params.get("edit")) router.replace("/librarian/books");
  };

  return (
    <Container>
      <PageHeader
        eyebrow="Librarian"
        title="Books"
        body={`${state.books.length} titles in the catalogue.`}
        actions={
          <button className="btn btn-forest btn-sm" onClick={() => setEditing("new")}>
            <Plus className="h-4 w-4" /> Add book
          </button>
        }
      />
      <div className="mt-6">
        <LibrarianNav />
      </div>

      {editing && (
        <div className="mt-8">
          <BookForm
            key={editing}
            categories={state.categories}
            initial={editingBook ? { ...editingBook } : emptyDraft(state.categories[0]?.id ?? "cs")}
            onClose={closeForm}
            onSave={(d) => {
              if (editingBook) {
                updateBook(editingBook.id, d);
                setFlash({ ok: true, message: `"${d.title}" updated.` });
              } else {
                addBook(d);
                setFlash({ ok: true, message: `"${d.title}" added to the catalogue.` });
              }
              closeForm();
            }}
          />
        </div>
      )}

      <label className="relative mt-8 block max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
        <input className="input pl-9" placeholder="Filter by title, author, ISBN or shelf…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter books" />
      </label>

      <div className="card mt-4 overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Shelf</th>
              <th>Copies</th>
              <th>Availability</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((b) => {
              const a = availableCopies(b, state.loans);
              return (
                <tr key={b.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <BookCover book={b} size="sm" />
                      <div className="min-w-0">
                        <p className="max-w-[18rem] truncate font-medium">{b.title}</p>
                        <p className="truncate text-xs text-ink-3">{b.author} · {b.isbn}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap text-ink-2">{state.categories.find((c) => c.id === b.categoryId)?.name}</td>
                  <td>{b.shelf}</td>
                  <td className="tabular-nums">{b.copies}</td>
                  <td>{a > 0 ? <Badge tone="good">{a} in</Badge> : <Badge tone="bad">All out</Badge>}</td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditing(b.id)} aria-label={`Edit ${b.title}`}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        className="btn btn-ghost btn-sm text-bad"
                        aria-label={`Remove ${b.title}`}
                        onClick={() => {
                          if (window.confirm(`Remove "${b.title}" from the catalogue?`)) setFlash(removeBook(b.id));
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {list.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-ink-3">No books match that filter.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <FlashMessage flash={flash} onDone={() => setFlash(null)} />
    </Container>
  );
}

export default function BooksPage() {
  return (
    <Suspense fallback={<Container><Skeleton className="h-96" /></Container>}>
      <ManageBooks />
    </Suspense>
  );
}
