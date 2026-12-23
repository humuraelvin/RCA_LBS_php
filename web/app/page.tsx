"use client";

import Link from "next/link";
import { ArrowRight, BarChart3, BookMarked, Clock3, Search, ShieldCheck, Users } from "lucide-react";
import { BookCover } from "@/components/book-cover";
import { Container } from "@/components/ui";
import { useStore } from "@/lib/store";
import { isActive, isOverdue } from "@/lib/utils";

const features = [
  { icon: Search, title: "Searchable catalogue", body: "Find any title by name, author or ISBN and filter by category and availability in a click." },
  { icon: Clock3, title: "Loans with due dates", body: "14-day loans, one renewal, three books at a time. Members always know what is due and when." },
  { icon: ShieldCheck, title: "Fair, automatic fines", body: "RWF 100 per overdue day, computed from the real calendar and settled at the desk." },
  { icon: Users, title: "Member registry", body: "Students and staff with class groups, membership numbers and suspension controls." },
  { icon: BookMarked, title: "Issue & return desk", body: "A fast librarian workflow: pick a member, scan a title, issue or receive in seconds." },
  { icon: BarChart3, title: "Reports that matter", body: "Loans per month, overdue load and the most borrowed titles, live from the ledger." },
];

export default function LandingPage() {
  const { state, hydrated, session } = useStore();
  const books = state.books;
  const out = state.loans.filter(isActive).length;
  const overdue = state.loans.filter((l) => isOverdue(l)).length;
  const copies = books.reduce((s, b) => s + b.copies, 0);
  const featured = ["b21", "b01", "b10", "b31", "b27", "b09"].map((id) => books.find((b) => b.id === id)).filter(Boolean) as typeof books;

  return (
    <>
      <section className="relative overflow-hidden">
        <Container className="grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="eyebrow">Rwanda Coding Academy · Library</p>
            <h1 className="font-display mt-3 text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              Every book,
              <br />
              <span className="italic text-oxblood">accounted for.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-ink-2">
              A library management system for a school that runs on code: browse the shelves, borrow with a tap, return on time, and let the librarian see the whole ledger at a glance.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalogue" className="btn btn-primary">
                Browse the catalogue <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href={session ? (session.role === "librarian" ? "/librarian" : "/dashboard") : "/login"} className="btn btn-ghost">
                {session ? "Open my dashboard" : "Sign in to the demo"}
              </Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
              {[
                ["Titles", books.length.toString()],
                ["Copies on shelf", (copies - out).toString()],
                ["On loan", `${out}`],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs uppercase tracking-[0.12em] text-ink-3">{k}</dt>
                  <dd className="font-display mt-1 text-2xl font-semibold tabular-nums">
                    {hydrated ? v : "—"}
                    {hydrated && k === "On loan" && overdue > 0 && <span className="ml-1.5 font-sans text-xs font-medium text-bad">{overdue} overdue</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-gold/20 via-transparent to-oxblood/10" />
            <div className="grid grid-cols-3 gap-4 rounded-2xl border border-line bg-cream/70 p-5 shadow-[0_30px_60px_-30px_rgba(29,26,22,0.35)] backdrop-blur">
              {featured.map((b, i) => (
                <Link key={b.id} href={`/books/${b.id}`} className={i % 2 ? "translate-y-3" : ""} aria-label={b.title}>
                  <BookCover book={b} size="md" className="h-40 w-full transition-transform hover:-translate-y-1" />
                </Link>
              ))}
            </div>
            <p className="mt-3 text-center text-xs text-ink-3">A few of this term&apos;s most borrowed titles</p>
          </div>
        </Container>
      </section>

      <section className="border-y border-line bg-cream/60">
        <Container>
          <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-start">
            <div>
              <p className="eyebrow">What it does</p>
              <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight">The whole lending loop, in one place.</h2>
              <p className="mt-3 text-ink-2">Built around the same model as the original PHP system: books, categories, members, issues, returns and fines. Now with a UI that students actually want to open.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {features.map((f) => (
                <div key={f.title} className="card p-5">
                  <f.icon className="h-5 w-5 text-oxblood" />
                  <p className="font-display mt-3 text-lg font-semibold">{f.title}</p>
                  <p className="mt-1 text-sm text-ink-2">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section>
        <Container className="grid gap-6 md:grid-cols-2">
          <div className="card flex flex-col justify-between bg-ink p-8 text-paper">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-gold">Try it as a member</p>
              <h3 className="font-display mt-2 text-2xl font-semibold">Borrow, renew, and pay a fine.</h3>
              <p className="mt-2 text-sm text-paper/75">Sign in as Elvin Humura (Year 3) to see an overdue book, a loan due soon and a full reading history.</p>
            </div>
            <Link href="/login?role=member" className="btn mt-6 w-fit bg-paper text-ink hover:bg-paper-2">
              Continue as a member <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="card flex flex-col justify-between bg-forest p-8 text-cream">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-gold">Try it as the librarian</p>
              <h3 className="font-display mt-2 text-2xl font-semibold">Run the desk and read the reports.</h3>
              <p className="mt-2 text-sm text-cream/75">Issue and receive books, add titles, manage members and watch the monthly charts update as you go.</p>
            </div>
            <Link href="/login?role=librarian" className="btn mt-6 w-fit bg-cream text-forest hover:bg-paper-2">
              Open the librarian desk <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
