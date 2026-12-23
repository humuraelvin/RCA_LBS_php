"use client";

import { AlertCircle, CheckCircle2, Inbox } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { cx } from "@/lib/utils";

export function Badge({ tone = "neutral", children, className }: { tone?: "neutral" | "good" | "warn" | "bad" | "forest"; children: ReactNode; className?: string }) {
  const tones = {
    neutral: "bg-paper-2 text-ink-2 border-line",
    good: "bg-good/10 text-good border-good/30",
    warn: "bg-warn/10 text-warn border-warn/30",
    bad: "bg-bad/10 text-bad border-bad/30",
    forest: "bg-forest/10 text-forest border-forest/30",
  };
  return <span className={cx("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide", tones[tone], className)}>{children}</span>;
}

export function EmptyState({ icon, title, body, action }: { icon?: ReactNode; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-paper-2 text-ink-3">{icon ?? <Inbox className="h-5 w-5" />}</span>
      <p className="font-display mt-4 text-xl font-semibold">{title}</p>
      {body && <p className="mt-1 max-w-sm text-sm text-ink-3">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function StatTile({ label, value, hint, tone = "neutral" }: { label: string; value: ReactNode; hint?: string; tone?: "neutral" | "good" | "warn" | "bad" }) {
  const accent = { neutral: "border-l-ink", good: "border-l-good", warn: "border-l-warn", bad: "border-l-bad" }[tone];
  return (
    <div className={cx("card border-l-4 px-5 py-4", accent)}>
      <p className="label">{label}</p>
      <p className="font-display text-3xl font-semibold tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-3">{hint}</p>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, body, actions }: { eyebrow?: string; title: string; body?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {body && <p className="mt-2 max-w-2xl text-ink-2">{body}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export type Flash = { ok: boolean; message: string } | null;

export function FlashMessage({ flash, onDone }: { flash: Flash; onDone?: () => void }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!flash) return;
    setVisible(true);
    const t = setTimeout(() => {
      setVisible(false);
      onDone?.();
    }, 4500);
    return () => clearTimeout(t);
  }, [flash, onDone]);
  if (!flash || !visible) return null;
  return (
    <div
      role="status"
      className={cx(
        "fixed bottom-5 left-1/2 z-50 flex w-[min(92vw,30rem)] -translate-x-1/2 items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg",
        flash.ok ? "border-good/40 bg-cream text-ink" : "border-bad/40 bg-cream text-ink",
      )}
    >
      {flash.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-good" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-bad" />}
      <span>{flash.message}</span>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("skeleton", className)} aria-hidden />;
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10", className)}>{children}</div>;
}
