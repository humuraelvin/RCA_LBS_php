"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { format, parseISO } from "date-fns";
import { ArrowLeft, BookX, CalendarDays, Hash, Layers, MapPin } from "lucide-react";
import { BookCover } from "@/components/book-cover";
import { BookCard } from "@/components/book-card";
import { Badge, Container, EmptyState, FlashMessage, Skeleton } from "@/components/ui";
import type { Flash } from "@/components/ui";
import { useStore } from "@/lib/store";
import { LOAN_DAYS } from "@/lib/types";
import { availableCopies, isActive } from "@/lib/utils";

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, hydrated, session, currentMember, borrow, returnLoan } = useStore();
  const router = useRouter();
  const [flash, setFlash] = useState<Flash>(null);

  if (!hydrated) {
    return (
      <Container>
        <Skeleton className="h-80" />
      </Container>
    );
  }

  const book = state.books.find((b) => b.id === id);
  if (!book) {
    return (
      <Container>
        <EmptyState icon={<BookX className="h-5 w-5" />} title="Book not found" body="It may have been removed from the catalogue." action={<Link href="/catalogue" className="btn btn-ghost btn-sm">Back to catalogue</Link>} />
      </Container>
    );
  }

  const category = state.categories.find((c) => c.id === book.categoryId);
  const available = availableCopies(book, state.loans);
  const myLoan = currentMember ? state.loans.find((l) => l.bookId === book.id && l.memberId === currentMember.id && isActive(l)) : undefined;
  const history = state.loans.filter((l) => l.bookId === book.id);
  const related = state.books.filter((b) => b.categoryId === book.categoryId && b.id !== book.id).slice(0, 3);
  const activeLoans = state.loans.filter((l) => l.bookId === book.id && isActive(l));

  const onBorrow = () => {
    if (!session) return router.push("/login");
    if (!currentMember) return;
    setFlash(borrow(book.id, currentMember.id));
  };

  return (
    <Container>
      <Link href="/catalogue" className="inline-flex items-center gap-1 text-sm text-ink-3 hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Catalogue
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[auto_1fr]">
        <div className="mx-auto lg:mx-0">
          <BookCover book={book} size="lg" />
        </div>
        <div className="min-w-0">
          <p className="eyebrow">{category?.name}</p>
          <h1 className="font-display mt-2 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">{book.title}</h1>
          <p className="mt-2 text-lg text-ink-2">{book.author}</p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {available > 0 ? <Badge tone="good">{available} of {book.copies} copies available</Badge> : <Badge tone="bad">All copies on loan</Badge>}
            {myLoan && <Badge tone="forest">On loan to you · due {format(parseISO(myLoan.dueAt), "d MMM")}</Badge>}
            <Badge>{history.length} loans to date</Badge>
          </div>

          <p className="mt-6 max-w-2xl text-ink-2">{book.description}</p>

          <dl className="mt-6 grid max-w-2xl grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            {[
              [Hash, "ISBN", book.isbn],
              [MapPin, "Shelf", book.shelf],
              [Layers, "Pages", book.pages.toLocaleString()],
              [CalendarDays, "Published", `${book.publisher}, ${book.year}`],
            ].map(([Icon, k, v]) => {
              const I = Icon as typeof Hash;
              return (
                <div key={k as string} className="rounded-xl border border-line bg-cream p-3">
                  <dt className="flex items-center gap-1 text-[11px] uppercase tracking-wide text-ink-3">
                    <I className="h-3 w-3" /> {k as string}
                  </dt>
                  <dd className="mt-1 font-medium">{v as string}</dd>
                </div>
              );
            })}
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {session?.role === "librarian" ? (
              <>
                <Link href={`/librarian/desk?book=${book.id}`} className="btn btn-forest">
                  Issue at the desk
                </Link>
                <Link href={`/librarian/books?edit=${book.id}`} className="btn btn-ghost">
                  Edit details
                </Link>
              </>
            ) : myLoan ? (
              <button className="btn btn-ghost" onClick={() => setFlash(returnLoan(myLoan.id))}>
                Return this book
              </button>
            ) : (
              <button className="btn btn-primary" onClick={onBorrow} disabled={available === 0}>
                {session ? `Borrow for ${LOAN_DAYS} days` : "Sign in to borrow"}
              </button>
            )}
            {available === 0 && !myLoan && activeLoans.length > 0 && (
              <span className="text-sm text-ink-3">Next copy due back {format(parseISO([...activeLoans].sort((a, b) => a.dueAt.localeCompare(b.dueAt))[0].dueAt), "d MMM yyyy")}</span>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-2xl font-semibold">More in {category?.name}</h2>
            <Link href="/catalogue" className="text-sm text-ink-3 hover:text-ink">See all</Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {related.map((b) => (
              <BookCard key={b.id} book={b} category={category} available={availableCopies(b, state.loans)} />
            ))}
          </div>
        </section>
      )}

      <FlashMessage flash={flash} onDone={() => setFlash(null)} />
    </Container>
  );
}
