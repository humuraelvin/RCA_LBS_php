"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, LayoutDashboard, Library, LogOut, Menu, UserCircle2, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import { cx } from "@/lib/utils";

const memberLinks = [
  { href: "/catalogue", label: "Catalogue" },
  { href: "/dashboard", label: "My loans" },
];
const librarianLinks = [
  { href: "/librarian", label: "Overview" },
  { href: "/librarian/desk", label: "Issue desk" },
  { href: "/librarian/books", label: "Books" },
  { href: "/librarian/members", label: "Members" },
  { href: "/catalogue", label: "Catalogue" },
];
const guestLinks = [{ href: "/catalogue", label: "Catalogue" }];

export function Shell({ children }: { children: ReactNode }) {
  const { session, logout, hydrated } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const links = !hydrated ? guestLinks : session?.role === "librarian" ? librarianLinks : session ? memberLinks : guestLinks;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5" aria-label="RCA Library home">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-oxblood text-cream">
              <Library className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="font-display block text-lg font-semibold tracking-tight">RCA Library</span>
              <span className="block text-[11px] uppercase tracking-[0.18em] text-ink-3">Rwanda Coding Academy</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {links.map((l) => {
              const active = pathname === l.href || (l.href !== "/librarian" && pathname.startsWith(l.href + "/")) || (l.href === "/librarian" && pathname === "/librarian");
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cx(
                    "rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                    active ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2 hover:text-ink",
                  )}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            {hydrated && session ? (
              <>
                <span className="flex items-center gap-2 rounded-full border border-line bg-cream px-3 py-1.5 text-sm">
                  <UserCircle2 className="h-4 w-4 text-ink-3" />
                  <span className="font-medium">{session.name}</span>
                  <span className={cx("rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide", session.role === "librarian" ? "bg-forest text-cream" : "bg-gold/20 text-ink-2")}>
                    {session.role}
                  </span>
                </span>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    logout();
                    router.push("/");
                  }}
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </>
            ) : (
              <Link href="/login" className="btn btn-primary btn-sm">
                Sign in
              </Link>
            )}
          </div>

          <button className="btn btn-ghost btn-sm md:hidden" aria-expanded={open} aria-label="Toggle menu" onClick={() => setOpen((o) => !o)}>
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {open && (
          <div className="border-t border-line bg-cream px-4 py-3 md:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className={cx("rounded-lg px-3 py-2 text-sm font-medium", pathname === l.href ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2")}>
                  {l.label}
                </Link>
              ))}
              {hydrated && session ? (
                <button
                  className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-ink-2 hover:bg-paper-2"
                  onClick={() => {
                    logout();
                    router.push("/");
                  }}
                >
                  <LogOut className="h-4 w-4" /> Sign out ({session.name})
                </button>
              ) : (
                <Link href="/login" className="btn btn-primary btn-sm mt-2 w-full">
                  Sign in
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-16 border-t border-line bg-paper-2/60">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-3">
          <div>
            <p className="font-display text-lg font-semibold">RCA Library</p>
            <p className="mt-1 max-w-xs text-sm text-ink-3">Library Management System for Rwanda Coding Academy, Nyabihu. Open Monday to Saturday, 07:30 to 20:00.</p>
          </div>
          <div className="text-sm text-ink-2">
            <p className="label">Quick links</p>
            <ul className="space-y-1">
              <li><Link href="/catalogue" className="hover:underline">Browse the catalogue</Link></li>
              <li><Link href="/login" className="hover:underline">Member sign in</Link></li>
              <li><Link href="/librarian" className="hover:underline">Librarian desk</Link></li>
            </ul>
          </div>
          <div className="rounded-xl border border-gold/40 bg-gold/10 p-4 text-sm text-ink-2">
            <p className="flex items-center gap-2 font-semibold text-ink">
              <BookOpen className="h-4 w-4 text-gold" /> Demo mode
            </p>
            <p className="mt-1">All data is stored in your browser (localStorage). Nothing leaves your device, and you can reset the demo from the librarian overview.</p>
          </div>
        </div>
        <div className="border-t border-line/70 py-4 text-center text-xs text-ink-3">
          <LayoutDashboard className="mr-1 inline h-3 w-3" /> Re-implemented from the original PHP/MySQL school project as a modern Next.js app.
        </div>
      </footer>
    </>
  );
}
