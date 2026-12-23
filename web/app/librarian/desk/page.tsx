"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { ArrowRightLeft, BookCheck, Search } from "lucide-react";
import { BookCover } from "@/components/book-cover";
import { LibrarianNav } from "@/components/librarian-nav";
import { Badge, Container, FlashMessage, PageHeader, Skeleton } from "@/components/ui";
import type { Flash } from "@/components/ui";
import { useLibrarian } from "@/lib/guards";
import { useStore } from "@/lib/store";
import { availableCopies, cx, daysOverdue, fineFor, formatRwf, initials, isActive, isOverdue } from "@/lib/utils";

function Desk() {
  const ready = useLibrarian();
  const { state, borrow, returnLoan, renewLoan, payFine } = useStore();
  const params = useSearchParams();
  const [memberQ, setMemberQ] = useState("");
  const [memberId, setMemberId] = useState<string | null>(null);
  const [bookQ, setBookQ] = useState("");
  const [bookId, setBookId] = useState<string | null>(params.get("book"));
  const [flash, setFlash] = useState<Flash>(null);

  const members = useMemo(() => {
    const q = memberQ.trim().toLowerCase();
    return state.members.filter((m) => !q || `${m.name} ${m.memberNo} ${m.email} ${m.group}`.toLowerCase().includes(q)).slice(0, 8);
  }, [state.members, memberQ]);

  const books = useMemo(() => {
    const q = bookQ.trim().toLowerCase();
    return state.books.filter((b) => !q || `${b.title} ${b.author} ${b.isbn}`.toLowerCase().includes(q)).slice(0, 8);
  }, [state.books, bookQ]);

  if (!ready) {
    return (
      <Container>
        <Skeleton className="h-10 w-72" />
        <Skeleton className="mt-8 h-80" />
      </Container>
    );
  }

  const member = state.members.find((m) => m.id === memberId) ?? null;
  const book = state.books.find((b) => b.id === bookId) ?? null;
  const memberLoans = member ? state.loans.filter((l) => l.memberId === member.id && isActive(l)).sort((a, b) => a.dueAt.localeCompare(b.dueAt)) : [];
  const memberUnpaid = member ? state.loans.filter((l) => l.memberId === member.id && !isActive(l) && !l.finePaid && fineFor(l) > 0) : [];
  const available = book ? availableCopies(book, state.loans) : 0;

  const issue = () => {
    if (!member || !book) return;
    const r = borrow(book.id, member.id);
    setFlash(r);
    if (r.ok) setBookId(null);
  };

  return (
    <Container>
      <PageHeader eyebrow="Librarian" title="Issue & return desk" body="Pick a member, pick a title, issue. Receive returns and settle fines from the member's panel." />
      <div className="mt-6">
        <LibrarianNav />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1fr]">
        {/* Member column */}
        <section className="card p-5">
          <p className="label">1 · Member</p>
          {member ? (
            <div>
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-ink text-sm font-bold text-paper">{initials(member.name)}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-semibold leading-tight">{member.name}</p>
                  <p className="text-xs text-ink-3">
                    {member.memberNo} · {member.group}
                  </p>
                </div>
                {member.status === "suspended" && <Badge tone="bad">Suspended</Badge>}
                <button className="btn btn-ghost btn-sm" onClick={() => setMemberId(null)}>
                  Change
                </button>
              </div>

              <p className="label mt-6">On loan ({memberLoans.length}/3)</p>
              {memberLoans.length === 0 ? (
                <p className="text-sm text-ink-3">No books out.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {memberLoans.map((l) => {
                    const b = state.books.find((x) => x.id === l.bookId);
                    const left = differenceInCalendarDays(parseISO(l.dueAt), new Date());
                    return (
                      <li key={l.id} className="flex items-center gap-3 py-3">
                        {b && <BookCover book={b} size="sm" />}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{b?.title}</p>
                          <p className="text-xs text-ink-3">
                            Due {format(parseISO(l.dueAt), "d MMM")}{" "}
                            {isOverdue(l) ? <span className="font-semibold text-bad">· {daysOverdue(l)}d late · {formatRwf(fineFor(l))}</span> : <span>· {left}d left</span>}
                          </p>
                        </div>
                        <button className="btn btn-ghost btn-sm" onClick={() => setFlash(renewLoan(l.id))} disabled={l.renewed || isOverdue(l)} title={l.renewed ? "Already renewed" : "Renew 7 days"}>
                          Renew
                        </button>
                        <button className="btn btn-forest btn-sm" onClick={() => setFlash(returnLoan(l.id))}>
                          <BookCheck className="h-4 w-4" /> Receive
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              {memberUnpaid.length > 0 && (
                <>
                  <p className="label mt-6">Unpaid fines</p>
                  <ul className="divide-y divide-line">
                    {memberUnpaid.map((l) => (
                      <li key={l.id} className="flex items-center gap-3 py-2 text-sm">
                        <span className="min-w-0 flex-1 truncate">{state.books.find((x) => x.id === l.bookId)?.title}</span>
                        <span className="tabular-nums text-warn">{formatRwf(fineFor(l))}</span>
                        <button className="btn btn-ghost btn-sm" onClick={() => setFlash(payFine(l.id))}>
                          Settle
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          ) : (
            <div>
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
                <input className="input pl-9" placeholder="Search by name, number or class…" value={memberQ} onChange={(e) => setMemberQ(e.target.value)} autoFocus aria-label="Search members" />
              </label>
              <ul className="mt-3 divide-y divide-line">
                {members.map((m) => {
                  const out = state.loans.filter((l) => l.memberId === m.id && isActive(l));
                  const late = out.some((l) => isOverdue(l));
                  return (
                    <li key={m.id}>
                      <button className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-paper-2" onClick={() => setMemberId(m.id)}>
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-paper-3 text-xs font-bold text-ink">{initials(m.name)}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{m.name}</span>
                          <span className="block truncate text-xs text-ink-3">
                            {m.memberNo} · {m.group}
                          </span>
                        </span>
                        {m.status === "suspended" ? <Badge tone="bad">Suspended</Badge> : late ? <Badge tone="bad">Overdue</Badge> : out.length ? <Badge>{out.length} out</Badge> : null}
                      </button>
                    </li>
                  );
                })}
                {members.length === 0 && <li className="py-6 text-center text-sm text-ink-3">No member matches.</li>}
              </ul>
            </div>
          )}
        </section>

        {/* Book column */}
        <section className="card p-5">
          <p className="label">2 · Book to issue</p>
          {book ? (
            <div>
              <div className="flex gap-4">
                <BookCover book={book} size="md" className="h-32 w-22" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-semibold leading-tight">{book.title}</p>
                  <p className="text-sm text-ink-2">{book.author}</p>
                  <p className="mt-1 text-xs text-ink-3">
                    ISBN {book.isbn} · Shelf {book.shelf}
                  </p>
                  <div className="mt-2">{available > 0 ? <Badge tone="good">{available} available</Badge> : <Badge tone="bad">None available</Badge>}</div>
                </div>
                <button className="btn btn-ghost btn-sm self-start" onClick={() => setBookId(null)}>
                  Change
                </button>
              </div>
              <div className={cx("mt-6 rounded-xl border p-4", member && available > 0 ? "border-forest/40 bg-forest/5" : "border-line bg-paper-2/50")}>
                <p className="text-sm">
                  {!member ? "Select a member to issue this book." : available === 0 ? "No copies available to issue." : `Issue to ${member.name} for 14 days, due ${format(new Date(Date.now() + 14 * 86400000), "d MMM yyyy")}.`}
                </p>
                <button className="btn btn-forest mt-3 w-full" onClick={issue} disabled={!member || available === 0}>
                  <ArrowRightLeft className="h-4 w-4" /> Issue book
                </button>
              </div>
            </div>
          ) : (
            <div>
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
                <input className="input pl-9" placeholder="Search title, author or ISBN…" value={bookQ} onChange={(e) => setBookQ(e.target.value)} aria-label="Search books" />
              </label>
              <ul className="mt-3 divide-y divide-line">
                {books.map((b) => {
                  const a = availableCopies(b, state.loans);
                  return (
                    <li key={b.id}>
                      <button className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-paper-2" onClick={() => setBookId(b.id)}>
                        <BookCover book={b} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{b.title}</span>
                          <span className="block truncate text-xs text-ink-3">
                            {b.author} · Shelf {b.shelf}
                          </span>
                        </span>
                        {a > 0 ? <Badge tone="good">{a} avail.</Badge> : <Badge tone="bad">Out</Badge>}
                      </button>
                    </li>
                  );
                })}
                {books.length === 0 && <li className="py-6 text-center text-sm text-ink-3">No title matches.</li>}
              </ul>
            </div>
          )}
        </section>
      </div>

      <FlashMessage flash={flash} onDone={() => setFlash(null)} />
    </Container>
  );
}

export default function DeskPage() {
  return (
    <Suspense fallback={<Container><Skeleton className="h-96" /></Container>}>
      <Desk />
    </Suspense>
  );
}
