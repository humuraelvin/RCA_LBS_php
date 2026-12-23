"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "./store";

/** Redirects unless the current session is the librarian. Returns true once it is safe to render. */
export function useLibrarian(): boolean {
  const { hydrated, session } = useStore();
  const router = useRouter();
  useEffect(() => {
    if (!hydrated) return;
    if (!session) router.replace("/login?role=librarian");
    else if (session.role !== "librarian") router.replace("/dashboard");
  }, [hydrated, session, router]);
  return hydrated && session?.role === "librarian";
}
