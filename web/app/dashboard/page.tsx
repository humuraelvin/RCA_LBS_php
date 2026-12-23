"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { BookOpenCheck, History, ReceiptText } from "lucide-react";
import { BookCover } from "@/components/book-cover";
import { Badge, Container, EmptyState, FlashMessage, PageHeader, Skeleton, StatTile } from "@/components/ui";
import type { Flash } from "@/components/ui";
import { useStore } from "@/lib/store";
import { MAX_ACTIVE_LOANS } from "@/lib/types";
import { daysOverdue, fineFor, formatRwf, isActive, isOverdue } from "@/lib/utils";

export default function DashboardPage() {
  const { state, hydrated, session, currentMember, returnLoan, renewLoan, payFine } = useStore();
  const router = useRouter();
  const [flash, setFlash] = useState<Flash>(null);

  useEffect(() => {
    if (!hydrated) return;
    if (!session) router.replace("/login");
    else if (session.role === "librarian") router.replace("/librarian");
  }, [hydrated, session, router]);

  if (!hydrated || !currentMember) {
    return (
      <Container>
        <Skeleton className="h-10 w-64" />
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </Container>
    );
  }

  const mine = state.loans.filter((l) => l.memberId === currentMember.id);
  const active = mine.filter(isActive).sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  const history = mine.filter((l) => !isActive(l)).sort((a, b) => (b.returnedAt ?? "").localeCompare(a.returnedAt ?? ""));
  const unpaid = mine.filter((l) => fineFor(l) > 0 && !l.finePaid);
  const owed = unpaid.reduce((s, l) => s + fineFor(l), 0);
  const overdueCount = active.filter((l) => isOverdue(l)).length;
  const bookOf = (id: string) => state.books.find((b) => b.id === id);

  return (
    <Container>
      <PageHeader
        eyebrow={`${currentMember.memberNo} · ${currentMember.group}`}
        title={`Welcome back, ${currentMember.name.split(" ")[0]}`}
        body={overdueCount ? `You have ${overdueCount} overdue ${overdueCount === 1 ? "book" : "books"}. Return it to keep borrowing.` : "Everything is on time. Happy reading."}
        actions={
          <Link href="/catalogue" className="btn btn-primary btn-sm">
            Find a book
          </Link>
        }
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <StatTile label="Books on loan" value={`${active.length} / ${MAX_ACTIVE_LOANS}`} hint="Three at a time, 14 days each" />
        <StatTile label="Overdue" value={overdueCount} tone={overdueCount ? "bad" : "good"} hint={overdueCount ? "RWF 100 per day" : "No fines accruing"} />
        <StatTile label="Fines owed" value={formatRwf(owed)} tone={owed ? "warn" : "neutral"} hint={owed ? "Settle at the desk or below" : "All settled"} />
      </div>

      <section className="mt-10">
        <h2 className="font-display flex items-center gap-2 text-2xl font-semibold">
          <BookOpenCheck className="h-5 w-5 text-oxblood" /> Current loans
        </h2>
        {active.length === 0 ? (
          <div className="mt-4">
            <EmptyState title="Nothing on loan" body="Browse the catalogue and borrow up to three titles at a time." action={<Link href="/catalogue" className="btn btn-primary btn-sm">Browse catalogue</Link>} />
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {active.map((loan) => {
              const book = bookOf(loan.bookId);
              if (!book) return null;
              const left = differenceInCalendarDays(parseISO(loan.dueAt), new Date());
              const overdue = left < 0;
              return (
                <div key={loan.id} className="card flex gap-4 p-4">
                  <Link href={`/books/${book.id}`}>
                    <BookCover book={book} size="md" className="h-32 w-22" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link href={`/books/${book.id}`} className="font-display line-clamp-2 text-lg font-semibold leading-tight hover:underline">
                      {book.title}
                    </Link>
                    <p className="line-clamp-1 text-sm text-ink-2">{book.author}</p>
                    <p className="mt-2 text-xs text-ink-3">
                      Issued {format(parseISO(loan.issuedAt), "d MMM")} · due {format(parseISO(loan.dueAt), "d MMM yyyy")}
                    </p>
                    <div className="mt-2">
                      {overdue ? (
                        <Badge tone="bad">{daysOverdue(loan)} days overdue · {formatRwf(fineFor(loan))}</Badge>
                      ) : left <= 3 ? (
                        <Badge tone="warn">Due {left === 0 ? "today" : `in ${left} days`}</Badge>
                      ) : (
                        <Badge tone="good">{left} days left</Badge>
                      )}
                    </div>
                    <div className="mt-auto flex flex-wrap gap-2 pt-3">
                      <button className="btn btn-primary btn-sm" onClick={() => setFlash(returnLoan(loan.id))}>
                        Return
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setFlash(renewLoan(loan.id))} disabled={loan.renewed || overdue}>
                        {loan.renewed ? "Renewed" : "Renew +7 days"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {unpaid.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display flex items-center gap-2 text-2xl font-semibold">
            <ReceiptText className="h-5 w-5 text-warn" /> Fines
          </h2>
          <div className="card mt-4 overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Due</th>
                  <th>Days late</th>
                  <th>Amount</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {unpaid.map((l) => (
                  <tr key={l.id}>
                    <td className="font-medium">{bookOf(l.bookId)?.title}</td>
                    <td>{format(parseISO(l.dueAt), "d MMM yyyy")}</td>
                    <td>{daysOverdue(l)}</td>
                    <td className="tabular-nums">{formatRwf(fineFor(l))}</td>
                    <td className="text-right">
                      {isActive(l) ? (
                        <span className="text-xs text-ink-3">Return first</span>
                      ) : (
                        <button className="btn btn-ghost btn-sm" onClick={() => setFlash(payFine(l.id))}>
                          Pay now
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="font-display flex items-center gap-2 text-2xl font-semibold">
          <History className="h-5 w-5 text-ink-3" /> Reading history
        </h2>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-ink-3">Returned books will appear here.</p>
        ) : (
          <div className="card mt-4 overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Issued</th>
                  <th>Returned</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map((l) => {
                  const book = bookOf(l.bookId);
                  const fine = fineFor(l);
                  return (
                    <tr key={l.id}>
                      <td>
                        <Link href={`/books/${l.bookId}`} className="font-medium hover:underline">
                          {book?.title ?? "Removed title"}
                        </Link>
                        <span className="block text-xs text-ink-3">{book?.author}</span>
                      </td>
                      <td>{format(parseISO(l.issuedAt), "d MMM yyyy")}</td>
                      <td>{l.returnedAt ? format(parseISO(l.returnedAt), "d MMM yyyy") : "—"}</td>
                      <td>{fine > 0 ? <Badge tone={l.finePaid ? "neutral" : "warn"}>{l.finePaid ? "Fine paid" : `Late · ${formatRwf(fine)}`}</Badge> : <Badge tone="good">On time</Badge>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <FlashMessage flash={flash} onDone={() => setFlash(null)} />
    </Container>
  );
}
