import { coverHue, cx } from "@/lib/utils";
import type { Book } from "@/lib/types";

/** Procedurally styled cover so the catalogue never shows a broken image. */
export function BookCover({ book, size = "md", className }: { book: Pick<Book, "id" | "title" | "author">; size?: "sm" | "md" | "lg"; className?: string }) {
  const hue = coverHue(book.id + book.title);
  const sizes = {
    sm: "h-16 w-11 text-[7px]",
    md: "h-44 w-32 text-[11px]",
    lg: "h-72 w-52 text-base",
  } as const;
  const palette = [
    [`hsl(${hue} 38% 28%)`, `hsl(${hue} 42% 18%)`],
    [`hsl(${hue} 45% 40%)`, `hsl(${(hue + 30) % 360} 40% 26%)`],
    [`hsl(${hue} 30% 88%)`, `hsl(${hue} 28% 74%)`],
  ];
  const variant = hue % 3;
  const [c1, c2] = palette[variant];
  const light = variant === 2;
  return (
    <div
      className={cx("relative shrink-0 overflow-hidden rounded-r-md rounded-l-sm shadow-[0_6px_16px_-8px_rgba(0,0,0,0.5)]", sizes[size], className)}
      style={{ background: `linear-gradient(160deg, ${c1}, ${c2})` }}
      aria-hidden
    >
      <div className="absolute inset-y-0 left-0 w-[7%] bg-black/25" />
      <div className="absolute inset-y-0 left-[7%] w-px bg-white/20" />
      <div className={cx("absolute inset-0 flex flex-col justify-between p-[9%] pl-[14%]", light ? "text-ink" : "text-cream", size === "sm" && "justify-start")}>
        <div className={cx("h-[2px] w-1/3", light ? "bg-ink/50" : "bg-gold")} />
        {size !== "sm" && (
        <div>
          <p className="font-display line-clamp-4 font-semibold leading-[1.15] tracking-tight [overflow-wrap:anywhere]" style={{ fontSize: "1.45em" }}>
            {book.title}
          </p>
          <p className="mt-[0.6em] line-clamp-2 opacity-80" style={{ fontSize: "0.95em" }}>
            {book.author}
          </p>
        </div>
        )}
      </div>
    </div>
  );
}
