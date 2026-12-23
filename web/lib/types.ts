export type Role = "member" | "librarian";

export interface Category {
  id: string;
  name: string;
  blurb: string;
}

export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  categoryId: string;
  year: number;
  publisher: string;
  pages: number;
  shelf: string;
  copies: number;
  description: string;
  addedAt: string; // ISO date
}

export type MemberType = "student" | "staff";
export type MemberStatus = "active" | "suspended";

export interface Member {
  id: string;
  memberNo: string;
  name: string;
  email: string;
  type: MemberType;
  group: string; // class / department
  joinedAt: string;
  status: MemberStatus;
}

export interface Loan {
  id: string;
  bookId: string;
  memberId: string;
  issuedAt: string;
  dueAt: string;
  returnedAt: string | null;
  renewed: boolean;
  finePaid: boolean;
}

export interface Session {
  role: Role;
  memberId: string | null; // null for librarian
  name: string;
}

export interface LibraryState {
  version: number;
  categories: Category[];
  books: Book[];
  members: Member[];
  loans: Loan[];
  session: Session | null;
}

export const LOAN_DAYS = 14;
export const RENEW_DAYS = 7;
export const MAX_ACTIVE_LOANS = 3;
export const FINE_PER_DAY = 100; // RWF
