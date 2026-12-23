import { differenceInCalendarDays, parseISO } from "date-fns";
import { FINE_PER_DAY } from "./types";
import type { Book, Loan } from "./types";

export const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(" ");

export function daysOverdue(loan: Loan, now = new Date()): number {
  const end = loan.returnedAt ? parseISO(loan.returnedAt) : now;
  const d = differenceInCalendarDays(end, parseISO(loan.dueAt));
  return d > 0 ? d : 0;
}

export function fineFor(loan: Loan, now = new Date()): number {
  return daysOverdue(loan, now) * FINE_PER_DAY;
}

export function isActive(loan: Loan): boolean {
  return loan.returnedAt === null;
}

export function isOverdue(loan: Loan, now = new Date()): boolean {
  return isActive(loan) && daysOverdue(loan, now) > 0;
}

export function availableCopies(book: Book, loans: Loan[]): number {
  const out = loans.filter((l) => l.bookId === book.id && isActive(l)).length;
  return Math.max(0, book.copies - out);
}

export function formatRwf(n: number): string {
  return `RWF ${n.toLocaleString("en-US")}`;
}

export function slugId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
}

/** Deterministic hue for generated book covers. */
export function coverHue(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h % 360;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}
