"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { KeyRound, ShieldCheck, UserRound } from "lucide-react";
import { Container } from "@/components/ui";
import { useStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { cx, initials } from "@/lib/utils";

function LoginForm() {
  const { state, login, session, hydrated } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [role, setRole] = useState<Role>(params.get("role") === "librarian" ? "librarian" : "member");
  const [memberId, setMemberId] = useState("m02");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (hydrated && session) router.replace(session.role === "librarian" ? "/librarian" : "/dashboard");
  }, [hydrated, session, router]);

  const members = state.members.filter((m) => m.status === "active");
  const selected = members.find((m) => m.id === memberId) ?? members[0];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === "librarian") {
      login({ role: "librarian", memberId: null, name: "Ms. Uwimana" });
      router.push("/librarian");
    } else if (selected) {
      login({ role: "member", memberId: selected.id, name: selected.name });
      router.push("/dashboard");
    }
  };

  return (
    <Container className="max-w-5xl">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div>
          <p className="eyebrow">Demo sign in</p>
          <h1 className="font-display mt-2 text-4xl font-semibold tracking-tight">Who are you today?</h1>
          <p className="mt-3 text-ink-2">
            The original system had student and admin logins backed by MySQL. In this demo, pick a role and a profile; any email and password are accepted.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-ink-2">
            <li className="flex gap-3"><UserRound className="mt-0.5 h-4 w-4 text-oxblood" /> <span><strong>Members</strong> browse, borrow, renew and settle fines.</span></li>
            <li className="flex gap-3"><ShieldCheck className="mt-0.5 h-4 w-4 text-forest" /> <span><strong>The librarian</strong> runs the issue desk, manages books and members, and reads reports.</span></li>
            <li className="flex gap-3"><KeyRound className="mt-0.5 h-4 w-4 text-gold" /> <span>Your session and data live in this browser only.</span></li>
          </ul>
        </div>

        <form onSubmit={submit} className="card p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-paper-2 p-1" role="tablist" aria-label="Role">
            {(["member", "librarian"] as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                role="tab"
                aria-selected={role === r}
                onClick={() => setRole(r)}
                className={cx("rounded-lg px-3 py-2 text-sm font-semibold capitalize transition-colors", role === r ? "bg-cream text-ink shadow-sm" : "text-ink-3 hover:text-ink")}
              >
                {r}
              </button>
            ))}
          </div>

          {role === "member" ? (
            <div className="mt-6">
              <span className="label">Choose a profile</span>
              <div className="grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {members.map((m) => (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => setMemberId(m.id)}
                    aria-pressed={memberId === m.id}
                    className={cx(
                      "flex items-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors",
                      memberId === m.id ? "border-oxblood bg-oxblood/5" : "border-line hover:bg-paper-2",
                    )}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-paper">{initials(m.name)}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{m.name}</span>
                      <span className="block truncate text-xs text-ink-3">{m.group}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-6 flex items-center gap-3 rounded-xl border border-forest/30 bg-forest/5 px-4 py-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-forest text-sm font-bold text-cream">MU</span>
              <div>
                <p className="text-sm font-semibold">Ms. Uwimana · Head Librarian</p>
                <p className="text-xs text-ink-3">Full access to the desk, catalogue and reports</p>
              </div>
            </div>
          )}

          <div className="mt-6 grid gap-4">
            <label>
              <span className="label">Email</span>
              <input className="input" type="email" placeholder={role === "librarian" ? "librarian@rca.ac.rw" : selected?.email ?? "you@rca.ac.rw"} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />
            </label>
            <label>
              <span className="label">Password</span>
              <input className="input" type="password" placeholder="anything works in demo mode" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="off" />
            </label>
          </div>

          <button type="submit" className={cx("btn mt-6 w-full", role === "librarian" ? "btn-forest" : "btn-primary")}>
            {role === "librarian" ? "Enter the librarian desk" : `Continue as ${selected?.name.split(" ")[0] ?? "member"}`}
          </button>
          <p className="mt-3 text-center text-xs text-ink-3">Demo mode · no real credentials are checked or stored.</p>
        </form>
      </div>
    </Container>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Container><div className="skeleton h-96" /></Container>}>
      <LoginForm />
    </Suspense>
  );
}
