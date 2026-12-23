"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/utils";

const tabs = [
  { href: "/librarian", label: "Overview" },
  { href: "/librarian/desk", label: "Issue & return" },
  { href: "/librarian/books", label: "Books" },
  { href: "/librarian/members", label: "Members" },
];

export function LibrarianNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto rounded-full border border-line bg-cream p-1" aria-label="Librarian sections">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} className={cx("whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors", pathname === t.href ? "bg-forest text-cream" : "text-ink-2 hover:bg-paper-2")}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
