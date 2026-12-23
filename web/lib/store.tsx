"use client";

import { addDays, formatISO } from "date-fns";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { buildSeedState, STATE_VERSION } from "./seed";
import type { Book, LibraryState, Loan, Member, Session } from "./types";
import { LOAN_DAYS, MAX_ACTIVE_LOANS, RENEW_DAYS } from "./types";
import { availableCopies, fineFor, isActive, isOverdue, slugId } from "./utils";

const KEY = "rca-library-state";

type Result = { ok: true; message: string } | { ok: false; message: string };

interface StoreApi {
  state: LibraryState;
  hydrated: boolean;
  session: Session | null;
  currentMember: Member | null;
  login: (session: Session) => void;
  logout: () => void;
  borrow: (bookId: string, memberId: string) => Result;
  returnLoan: (loanId: string) => Result;
  renewLoan: (loanId: string) => Result;
  payFine: (loanId: string) => Result;
  addBook: (book: Omit<Book, "id" | "addedAt">) => Book;
  updateBook: (id: string, patch: Partial<Book>) => void;
  removeBook: (id: string) => Result;
  addMember: (m: Omit<Member, "id" | "memberNo" | "joinedAt" | "status">) => Member;
  updateMember: (id: string, patch: Partial<Member>) => void;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreApi | null>(null);

const today = () => formatISO(new Date(), { representation: "date" });

function load(): LibraryState {
  if (typeof window === "undefined") return buildSeedState();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LibraryState;
      if (parsed.version === STATE_VERSION) return parsed;
    }
  } catch {
    /* corrupt storage: fall through to a fresh seed */
  }
  return buildSeedState();
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LibraryState>(() => buildSeedState(new Date(0)));
  const [hydrated, setHydrated] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  /** Apply an update synchronously so actions can validate and report in one call. */
  const commit = useCallback((updater: (s: LibraryState) => LibraryState) => {
    const next = updater(stateRef.current);
    stateRef.current = next;
    setState(next);
  }, []);

  useEffect(() => {
    const loaded = load();
    stateRef.current = loaded;
    setState(loaded);
    setHydrated(true);
  }, [commit]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable: demo keeps running in memory */
    }
  }, [state, hydrated]);

  const login = useCallback((session: Session) => commit((s) => ({ ...s, session })), [commit]);
  const logout = useCallback(() => commit((s) => ({ ...s, session: null })), [commit]);

  const borrow = useCallback(
    (bookId: string, memberId: string): Result => {
      let result: Result = { ok: false, message: "Something went wrong." };
      commit((s) => {
        const book = s.books.find((b) => b.id === bookId);
        const member = s.members.find((m) => m.id === memberId);
        if (!book || !member) {
          result = { ok: false, message: "Book or member not found." };
          return s;
        }
        if (member.status === "suspended") {
          result = { ok: false, message: `${member.name}'s membership is suspended.` };
          return s;
        }
        const active = s.loans.filter((l) => l.memberId === memberId && isActive(l));
        if (active.some((l) => l.bookId === bookId)) {
          result = { ok: false, message: `${member.name} already has this title on loan.` };
          return s;
        }
        if (active.some((l) => isOverdue(l))) {
          result = { ok: false, message: `${member.name} has an overdue book. Return it before borrowing again.` };
          return s;
        }
        if (active.length >= MAX_ACTIVE_LOANS) {
          result = { ok: false, message: `Loan limit reached (${MAX_ACTIVE_LOANS} books at a time).` };
          return s;
        }
        if (availableCopies(book, s.loans) <= 0) {
          result = { ok: false, message: "No copies available right now." };
          return s;
        }
        const issuedAt = today();
        const loan: Loan = {
          id: slugId("l"),
          bookId,
          memberId,
          issuedAt,
          dueAt: formatISO(addDays(new Date(), LOAN_DAYS), { representation: "date" }),
          returnedAt: null,
          renewed: false,
          finePaid: false,
        };
        result = { ok: true, message: `"${book.title}" issued to ${member.name}. Due in ${LOAN_DAYS} days.` };
        return { ...s, loans: [...s.loans, loan] };
      });
      return result;
    },
    [commit],
  );

  const returnLoan = useCallback((loanId: string): Result => {
    let result: Result = { ok: false, message: "Loan not found." };
    commit((s) => {
      const loan = s.loans.find((l) => l.id === loanId);
      if (!loan || !isActive(loan)) return s;
      const fine = fineFor(loan);
      const book = s.books.find((b) => b.id === loan.bookId);
      result = {
        ok: true,
        message: fine > 0 ? `"${book?.title}" returned. Fine of RWF ${fine.toLocaleString()} recorded.` : `"${book?.title}" returned. Thank you!`,
      };
      return { ...s, loans: s.loans.map((l) => (l.id === loanId ? { ...l, returnedAt: today() } : l)) };
    });
    return result;
  }, [commit]);

  const renewLoan = useCallback((loanId: string): Result => {
    let result: Result = { ok: false, message: "Loan not found." };
    commit((s) => {
      const loan = s.loans.find((l) => l.id === loanId);
      if (!loan || !isActive(loan)) return s;
      if (loan.renewed) {
        result = { ok: false, message: "This loan has already been renewed once." };
        return s;
      }
      if (isOverdue(loan)) {
        result = { ok: false, message: "Overdue loans cannot be renewed. Please return the book." };
        return s;
      }
      const dueAt = formatISO(addDays(new Date(loan.dueAt), RENEW_DAYS), { representation: "date" });
      result = { ok: true, message: `Renewed. New due date: ${dueAt}.` };
      return { ...s, loans: s.loans.map((l) => (l.id === loanId ? { ...l, dueAt, renewed: true } : l)) };
    });
    return result;
  }, [commit]);

  const payFine = useCallback((loanId: string): Result => {
    let result: Result = { ok: false, message: "Loan not found." };
    commit((s) => {
      const loan = s.loans.find((l) => l.id === loanId);
      if (!loan) return s;
      result = { ok: true, message: "Fine settled. Receipt recorded." };
      return { ...s, loans: s.loans.map((l) => (l.id === loanId ? { ...l, finePaid: true } : l)) };
    });
    return result;
  }, [commit]);

  const addBook = useCallback((input: Omit<Book, "id" | "addedAt">): Book => {
    const book: Book = { ...input, id: slugId("b"), addedAt: today() };
    commit((s) => ({ ...s, books: [book, ...s.books] }));
    return book;
  }, [commit]);

  const updateBook = useCallback((id: string, patch: Partial<Book>) => {
    commit((s) => ({ ...s, books: s.books.map((b) => (b.id === id ? { ...b, ...patch, id } : b)) }));
  }, [commit]);

  const removeBook = useCallback((id: string): Result => {
    let result: Result = { ok: true, message: "Book removed from the catalogue." };
    commit((s) => {
      if (s.loans.some((l) => l.bookId === id && isActive(l))) {
        result = { ok: false, message: "Cannot remove a book while copies are on loan." };
        return s;
      }
      return { ...s, books: s.books.filter((b) => b.id !== id) };
    });
    return result;
  }, [commit]);

  const addMember = useCallback((input: Omit<Member, "id" | "memberNo" | "joinedAt" | "status">): Member => {
    const member: Member = {
      ...input,
      id: slugId("m"),
      memberNo: `RCA-${Math.floor(2400 + Math.random() * 500)}`,
      joinedAt: today(),
      status: "active",
    };
    commit((s) => ({ ...s, members: [...s.members, member] }));
    return member;
  }, [commit]);

  const updateMember = useCallback((id: string, patch: Partial<Member>) => {
    commit((s) => ({ ...s, members: s.members.map((m) => (m.id === id ? { ...m, ...patch, id } : m)) }));
  }, [commit]);

  const resetDemo = useCallback(() => {
    const fresh = buildSeedState();
    commit((s) => ({ ...fresh, session: s.session }));
  }, [commit]);

  const session = state.session;
  const currentMember = useMemo(
    () => (session?.memberId ? state.members.find((m) => m.id === session.memberId) ?? null : null),
    [session, state.members],
  );

  const api = useMemo<StoreApi>(
    () => ({
      state,
      hydrated,
      session,
      currentMember,
      login,
      logout,
      borrow,
      returnLoan,
      renewLoan,
      payFine,
      addBook,
      updateBook,
      removeBook,
      addMember,
      updateMember,
      resetDemo,
    }),
    [state, hydrated, session, currentMember, login, logout, borrow, returnLoan, renewLoan, payFine, addBook, updateBook, removeBook, addMember, updateMember, resetDemo],
  );

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreApi {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
