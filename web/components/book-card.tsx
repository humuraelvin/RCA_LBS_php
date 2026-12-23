"use client";

import Link from "next/link";
import { BookCover } from "./book-cover";
import { Badge } from "./ui";
import type { Book, Category } from "@/lib/types";

export function BookCard({ book, category, available }: { book: Book; category?: Category; available: number }) {
  return (
    <Link href={`/books/${book.id}`} className="card group flex gap-4 p-4 transition-transform hover:-translate-y-0.5">
      <BookCover book={book} size="md" className="h-36 w-24" />
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-oxblood">{category?.name ?? "Uncategorised"}</p>
        <h3 className="font-display mt-1 line-clamp-2 text-lg font-semibold leading-tight group-hover:underline">{book.title}</h3>
        <p className="mt-1 line-clamp-1 text-sm text-ink-2">{book.author}</p>
        <p className="mt-1 text-xs text-ink-3">
          {book.publisher} · {book.year} · Shelf {book.shelf}
        </p>
        <div className="mt-auto flex items-center justify-between pt-3">
          {available > 0 ? <Badge tone="good">{available} of {book.copies} available</Badge> : <Badge tone="bad">All {book.copies} on loan</Badge>}
        </div>
      </div>
    </Link>
  );
}
