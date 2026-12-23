"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { format, subMonths } from "date-fns";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { LibrarianNav } from "@/components/librarian-nav";
import { Badge, Container, FlashMessage, PageHeader, Skeleton, StatTile } from "@/components/ui";
import type { Flash } from "@/components/ui";
import { useLibrarian } from "@/lib/guards";
import { useStore } from "@/lib/store";
import { daysOverdue, fineFor, formatRwf, isActive, isOverdue } from "@/lib/utils";

const SERIES_1 = "#8a2f2a";
const SERIES_2 = "#b8862b";

const tooltipStyle = { background: "#fffdf8", border: "1px solid #d9cfbb", borderRadius: 10, fontSize: 12, color: "#1d1a16" };

export default function LibrarianOverview() {
  const ready = useLibrarian();
  const { state, returnLoan, resetDemo } = useStore();
  const [flash, setFlash] = useState<Flash>(null);

  const stats = useMemo(() => {
    const now = new Date();
    const active = state.loans.filter(isActive);
    const overdue = active.filter((l) => isOverdue(l, now));
    const outstandingFines = state.loans.filter((l) => !l.finePaid).reduce((s, l) => s + fineFor(l, now), 0);
    const copies = state.books.reduce((s, b) => s + b.copies, 0);

    const months = Array.from({ length: 6 }, (_, i) => {
      const d = subMonths(now, 5 - i);
      return { key: format(d, "yyyy-MM"), label: format(d, "MMM") };
    });
    const perMonth = months.map((m) => {
      const issued = state.loans.filter((l) => l.issuedAt.startsWith(m.key));
      const returnedLate = state.loans.filter((l) => l.returnedAt?.startsWith(m.key) && daysOverdue(l) > 0).length;
      return { month: m.label, loans: issued.length, late: returnedLate };
    });

    const counts = new Map<string, number>();
    for (const l of state.loans) counts.set(l.bookId, (counts.get(l.bookId) ?? 0) + 1);
    const popular = [...counts.entries()]
      .map(([id, n]) => ({ id, n, book: state.books.find((b) => b.id === id) }))
      .filter((p) => p.book)
      .sort((a, b) => b.n - a.n)
      .slice(0, 6)
      .map((p) => ({ name: p.book!.title.length > 28 ? p.book!.title.slice(0, 27) + "…" : p.book!.title, loans: p.n }));

    const byCategory = state.categories
      .map((c) => ({ name: c.name, loans: state.loans.filter((l) => state.books.find((b) => b.id === l.bookId)?.categoryId === c.id).length }))
      .sort((a, b) => b.loans - a.loans);

    return { active, overdue, outstandingFines, copies, perMonth, popular, byCategory };
  }, [state]);

  if (!ready) {
    return (
      <Container>
        <Skeleton className="h-10 w-72" />
        <div className="mt-8 grid gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </Container>
    );
  }

  const memberOf = (id: string) => state.members.find((m) => m.id === id);
  const bookOf = (id: string) => state.books.find((b) => b.id === id);
  const overdueSorted = [...stats.overdue].sort((a, b) => a.dueAt.localeCompare(b.dueAt));

  return (
    <Container>
      <PageHeader
        eyebrow="Librarian"
        title="Library overview"
        body={`${format(new Date(), "EEEE, d MMMM yyyy")} · ${stats.active.length} books out, ${stats.overdue.length} overdue.`}
        actions={
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              if (window.confirm("Reset the demo data to its original state? Your changes in this browser will be lost.")) {
                resetDemo();
                setFlash({ ok: true, message: "Demo data reset." });
              }
            }}
          >
            <RotateCcw className="h-4 w-4" /> Reset demo data
          </button>
        }
      />
      <div className="mt-6">
        <LibrarianNav />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Titles · copies" value={`${state.books.length} · ${stats.copies}`} hint={`${stats.copies - stats.active.length} copies on the shelf`} />
        <StatTile label="On loan" value={stats.active.length} hint="Active issues" />
        <StatTile label="Overdue" value={stats.overdue.length} tone={stats.overdue.length ? "bad" : "good"} hint="Needs follow-up" />
        <StatTile label="Fines outstanding" value={formatRwf(stats.outstandingFines)} tone={stats.outstandingFines ? "warn" : "neutral"} hint="Unpaid, including accruing" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <p className="font-display text-lg font-semibold">Loans per month</p>
          <p className="text-xs text-ink-3">Books issued, and of returns that month, how many came back late</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.perMonth} barGap={2}>
                <CartesianGrid vertical={false} strokeDasharray="0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} width={28} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(29,26,22,0.05)" }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} formatter={(value) => <span style={{ color: "#4a443b" }}>{value}</span>} />
                <Bar dataKey="loans" name="Issued" fill={SERIES_1} radius={[4, 4, 0, 0]} maxBarSize={36} />
                <Bar dataKey="late" name="Returned late" fill={SERIES_2} radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <p className="font-display text-lg font-semibold">Most borrowed titles</p>
          <p className="text-xs text-ink-3">All-time loans</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.popular} layout="vertical" margin={{ left: 8, right: 24 }}>
                <CartesianGrid horizontal={false} strokeDasharray="0" />
                <XAxis type="number" axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={170} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(29,26,22,0.05)" }} />
                <Bar dataKey="loans" name="Loans" fill={SERIES_1} radius={[0, 4, 4, 0]} maxBarSize={18} label={{ position: "right", fontSize: 11, fill: "#4a443b" }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="card p-5">
          <p className="font-display text-lg font-semibold">Loans by section</p>
          <p className="text-xs text-ink-3">Where the demand is</p>
          <ul className="mt-4 space-y-2">
            {stats.byCategory.map((c) => {
              const max = stats.byCategory[0]?.loans || 1;
              return (
                <li key={c.name} className="text-sm">
                  <div className="flex justify-between">
                    <span>{c.name}</span>
                    <span className="tabular-nums text-ink-3">{c.loans}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-paper-2">
                    <div className="h-1.5 rounded-full bg-forest" style={{ width: `${(c.loans / max) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-display flex items-center gap-2 text-lg font-semibold">
                <AlertTriangle className="h-4 w-4 text-bad" /> Overdue right now
              </p>
              <p className="text-xs text-ink-3">Sorted by how long they have been late</p>
            </div>
            <Link href="/librarian/desk" className="btn btn-ghost btn-sm">
              Open the desk
            </Link>
          </div>
          {overdueSorted.length === 0 ? (
            <p className="mt-6 text-sm text-ink-3">No overdue loans. The shelves are in good order.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Book</th>
                    <th>Due</th>
                    <th>Fine</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {overdueSorted.slice(0, 8).map((l) => (
                    <tr key={l.id}>
                      <td>
                        <span className="font-medium">{memberOf(l.memberId)?.name}</span>
                        <span className="block text-xs text-ink-3">{memberOf(l.memberId)?.memberNo}</span>
                      </td>
                      <td className="max-w-[16rem] truncate">{bookOf(l.bookId)?.title}</td>
                      <td>
                        <Badge tone="bad">{daysOverdue(l)}d late</Badge>
                      </td>
                      <td className="tabular-nums">{formatRwf(fineFor(l))}</td>
                      <td className="text-right">
                        <button className="btn btn-ghost btn-sm" onClick={() => setFlash(returnLoan(l.id))}>
                          Receive
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <FlashMessage flash={flash} onDone={() => setFlash(null)} />
    </Container>
  );
}
