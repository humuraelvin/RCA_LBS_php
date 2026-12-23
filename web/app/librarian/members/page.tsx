"use client";

import { useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { Plus, Search, UserMinus, UserPlus, X } from "lucide-react";
import { LibrarianNav } from "@/components/librarian-nav";
import { Badge, Container, FlashMessage, PageHeader, Skeleton } from "@/components/ui";
import type { Flash } from "@/components/ui";
import { useLibrarian } from "@/lib/guards";
import { useStore } from "@/lib/store";
import type { MemberType } from "@/lib/types";
import { fineFor, initials, isActive, isOverdue } from "@/lib/utils";

function ManageMembers() {
  const ready = useLibrarian();
  const { state, addMember, updateMember } = useStore();
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ name: "", email: "", type: "student" as MemberType, group: "" });
  const [flash, setFlash] = useState<Flash>(null);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return state.members.filter((m) => !s || `${m.name} ${m.email} ${m.memberNo} ${m.group}`.toLowerCase().includes(s)).sort((a, b) => a.name.localeCompare(b.name));
  }, [state.members, q]);

  if (!ready) {
    return (
      <Container>
        <Skeleton className="h-10 w-72" />
        <Skeleton className="mt-8 h-96" />
      </Container>
    );
  }

  const valid = draft.name.trim() && /\S+@\S+\.\S+/.test(draft.email) && draft.group.trim();

  return (
    <Container>
      <PageHeader
        eyebrow="Librarian"
        title="Members"
        body={`${state.members.length} registered members · ${state.members.filter((m) => m.status === "active").length} active.`}
        actions={
          <button className="btn btn-forest btn-sm" onClick={() => setAdding(true)}>
            <Plus className="h-4 w-4" /> Register member
          </button>
        }
      />
      <div className="mt-6">
        <LibrarianNav />
      </div>

      {adding && (
        <form
          className="card mt-8 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!valid) return;
            const m = addMember({ ...draft, name: draft.name.trim(), email: draft.email.trim(), group: draft.group.trim() });
            setFlash({ ok: true, message: `${m.name} registered as ${m.memberNo}.` });
            setDraft({ name: "", email: "", type: "student", group: "" });
            setAdding(false);
          }}
        >
          <div className="flex items-center justify-between">
            <p className="font-display text-lg font-semibold">Register a member</p>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAdding(false)} aria-label="Close form">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label><span className="label">Full name</span><input className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} required /></label>
            <label><span className="label">Email</span><input className="input" type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} required placeholder="name@rca.ac.rw" /></label>
            <label>
              <span className="label">Type</span>
              <select className="input" value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as MemberType })}>
                <option value="student">Student</option>
                <option value="staff">Staff</option>
              </select>
            </label>
            <label><span className="label">{draft.type === "student" ? "Class" : "Department"}</span><input className="input" value={draft.group} onChange={(e) => setDraft({ ...draft, group: e.target.value })} placeholder={draft.type === "student" ? "Year 1 · Foundation" : "Mathematics Department"} required /></label>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" className="btn btn-ghost" onClick={() => setAdding(false)}>Cancel</button>
            <button type="submit" className="btn btn-forest" disabled={!valid}><UserPlus className="h-4 w-4" /> Register</button>
          </div>
        </form>
      )}

      <label className="relative mt-8 block max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
        <input className="input pl-9" placeholder="Filter by name, number, class…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter members" />
      </label>

      <div className="card mt-4 overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>Member</th>
              <th>Group</th>
              <th>Joined</th>
              <th>Loans</th>
              <th>Fines due</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((m) => {
              const loans = state.loans.filter((l) => l.memberId === m.id);
              const out = loans.filter(isActive);
              const late = out.filter((l) => isOverdue(l)).length;
              const fines = loans.filter((l) => !l.finePaid).reduce((s, l) => s + fineFor(l), 0);
              return (
                <tr key={m.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-paper-3 text-xs font-bold">{initials(m.name)}</span>
                      <div className="min-w-0">
                        <p className="font-medium">{m.name}</p>
                        <p className="truncate text-xs text-ink-3">{m.memberNo} · {m.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap text-ink-2">
                    <span className="capitalize">{m.type}</span> · {m.group}
                  </td>
                  <td className="whitespace-nowrap">{format(parseISO(m.joinedAt), "MMM yyyy")}</td>
                  <td className="whitespace-nowrap">
                    {out.length} out{late ? <span className="text-bad"> · {late} late</span> : null}
                    <span className="block text-xs text-ink-3">{loans.length} all time</span>
                  </td>
                  <td className="tabular-nums">{fines ? <span className="text-warn">RWF {fines.toLocaleString()}</span> : <span className="text-ink-3">—</span>}</td>
                  <td>{m.status === "active" ? <Badge tone="good">Active</Badge> : <Badge tone="bad">Suspended</Badge>}</td>
                  <td className="text-right">
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        const next = m.status === "active" ? "suspended" : "active";
                        updateMember(m.id, { status: next });
                        setFlash({ ok: true, message: `${m.name} is now ${next}.` });
                      }}
                    >
                      {m.status === "active" ? <><UserMinus className="h-4 w-4" /> Suspend</> : <><UserPlus className="h-4 w-4" /> Reactivate</>}
                    </button>
                  </td>
                </tr>
              );
            })}
            {list.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-sm text-ink-3">No members match that filter.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <FlashMessage flash={flash} onDone={() => setFlash(null)} />
    </Container>
  );
}

export default function MembersPage() {
  return <ManageMembers />;
}
