import { addDays, formatISO, subDays } from "date-fns";
import type { Book, Category, LibraryState, Loan, Member } from "./types";
import { LOAN_DAYS } from "./types";

export const STATE_VERSION = 3;

const iso = (d: Date) => formatISO(d, { representation: "date" });

export const categories: Category[] = [
  { id: "cs", name: "Computer Science", blurb: "Algorithms, systems and the craft of programming." },
  { id: "web", name: "Web & Mobile", blurb: "Building for browsers and phones." },
  { id: "math", name: "Mathematics", blurb: "From calculus to discrete structures." },
  { id: "sci", name: "Science", blurb: "Physics, chemistry and biology references." },
  { id: "lit", name: "Literature", blurb: "Novels, poetry and essays worth re-reading." },
  { id: "rw", name: "Rwanda & Africa", blurb: "History, culture and society of the region." },
  { id: "biz", name: "Business & Leadership", blurb: "Entrepreneurship and how teams work." },
  { id: "lang", name: "Languages", blurb: "Kinyarwanda, English, French and Swahili." },
];

type BookSeed = [string, string, string, string, number, string, number, string, number, string];
// id, title, author, categoryId, year, publisher, pages, shelf, copies, description

const bookSeeds: BookSeed[] = [
  ["b01", "Introduction to Algorithms", "Thomas H. Cormen et al.", "cs", 2022, "MIT Press", 1312, "A1", 4, "The definitive reference on algorithm design and analysis, from sorting to graph theory and dynamic programming."],
  ["b02", "Clean Code", "Robert C. Martin", "cs", 2008, "Prentice Hall", 464, "A1", 3, "A handbook of agile software craftsmanship: naming, functions, comments and the discipline of writing readable code."],
  ["b03", "The Pragmatic Programmer", "David Thomas, Andrew Hunt", "cs", 2019, "Addison-Wesley", 352, "A1", 3, "Twenty years on, still the most practical guide to thinking like a professional software developer."],
  ["b04", "Structure and Interpretation of Computer Programs", "Harold Abelson, Gerald Jay Sussman", "cs", 1996, "MIT Press", 657, "A2", 2, "The classic MIT text on abstraction, recursion and the meaning of programs, written in Scheme."],
  ["b05", "Computer Networking: A Top-Down Approach", "James Kurose, Keith Ross", "cs", 2021, "Pearson", 800, "A2", 3, "Explains the Internet layer by layer, starting from the applications students already use."],
  ["b06", "Database System Concepts", "Abraham Silberschatz et al.", "cs", 2019, "McGraw-Hill", 1376, "A2", 2, "Relational design, SQL, transactions and storage, with worked examples for every concept."],
  ["b07", "Operating System Concepts", "Silberschatz, Galvin, Gagne", "cs", 2018, "Wiley", 1040, "A3", 2, "Processes, threads, memory and file systems explained with Linux and Windows case studies."],
  ["b08", "The Rust Programming Language", "Steve Klabnik, Carol Nichols", "cs", 2023, "No Starch Press", 560, "A3", 2, "Ownership, borrowing and fearless concurrency, taught by the Rust core team."],
  ["b09", "Python Crash Course", "Eric Matthes", "cs", 2023, "No Starch Press", 552, "A3", 5, "A fast, project-based introduction to Python with games, data visualisation and web apps."],
  ["b10", "Eloquent JavaScript", "Marijn Haverbeke", "web", 2018, "No Starch Press", 472, "B1", 4, "A modern introduction to programming through JavaScript, the browser and Node.js."],
  ["b11", "Learning React", "Alex Banks, Eve Porcello", "web", 2020, "O'Reilly", 310, "B1", 3, "Functional components, hooks and state management for building modern web interfaces."],
  ["b12", "PHP & MySQL: Novice to Ninja", "Tom Butler, Kevin Yank", "web", 2017, "SitePoint", 688, "B1", 3, "Build database-driven websites from scratch, the stack most RCA PHP projects are written in."],
  ["b13", "Flutter Apprentice", "Kodeco Team", "web", 2023, "Kodeco", 584, "B2", 2, "Cross-platform mobile apps with Dart and Flutter, from widgets to networking."],
  ["b14", "Designing Data-Intensive Applications", "Martin Kleppmann", "web", 2017, "O'Reilly", 616, "B2", 2, "Reliability, scalability and maintainability of the systems behind modern applications."],
  ["b15", "Calculus: Early Transcendentals", "James Stewart", "math", 2020, "Cengage", 1368, "C1", 4, "Limits, derivatives, integrals and series, with thousands of exercises."],
  ["b16", "Discrete Mathematics and Its Applications", "Kenneth H. Rosen", "math", 2018, "McGraw-Hill", 1118, "C1", 3, "Logic, sets, counting and graphs: the mathematics programmers actually use."],
  ["b17", "Linear Algebra Done Right", "Sheldon Axler", "math", 2015, "Springer", 340, "C1", 2, "An elegant treatment of vector spaces and linear maps that avoids determinants until the end."],
  ["b18", "A Brief History of Time", "Stephen Hawking", "sci", 1988, "Bantam", 256, "D1", 3, "Black holes, the Big Bang and the nature of time, explained for everyone."],
  ["b19", "Physics for Scientists and Engineers", "Raymond Serway, John Jewett", "sci", 2018, "Cengage", 1296, "D1", 2, "Mechanics, electricity and modern physics with worked problem-solving strategies."],
  ["b20", "The Selfish Gene", "Richard Dawkins", "sci", 1976, "Oxford University Press", 360, "D2", 2, "Evolution seen from the gene's point of view, one of the most influential science books ever written."],
  ["b21", "Things Fall Apart", "Chinua Achebe", "lit", 1958, "Heinemann", 209, "E1", 4, "Okonkwo's story and the arrival of colonial rule in an Igbo village. The African novel that changed world literature."],
  ["b22", "Half of a Yellow Sun", "Chimamanda Ngozi Adichie", "lit", 2006, "Fourth Estate", 433, "E1", 2, "Love and loyalty during the Biafran war, told through three unforgettable characters."],
  ["b23", "Nineteen Eighty-Four", "George Orwell", "lit", 1949, "Secker & Warburg", 328, "E1", 3, "Winston Smith against Big Brother: surveillance, language and truth."],
  ["b24", "The Alchemist", "Paulo Coelho", "lit", 1988, "HarperCollins", 208, "E2", 3, "Santiago's journey from Andalusia to the pyramids in search of his personal legend."],
  ["b25", "Purple Hibiscus", "Chimamanda Ngozi Adichie", "lit", 2003, "Algonquin Books", 307, "E2", 2, "A coming-of-age story in Nigeria about family, faith and finding a voice."],
  ["b26", "Rwanda, Inc.", "Patricia Crisafulli, Andrea Redmond", "rw", 2012, "Palgrave Macmillan", 256, "F1", 2, "How a devastated nation rebuilt itself as a model for development and reconciliation."],
  ["b27", "We Wish to Inform You That Tomorrow We Will Be Killed with Our Families", "Philip Gourevitch", "rw", 1998, "Picador", 356, "F1", 2, "A searing, essential account of the 1994 Genocide against the Tutsi and its aftermath."],
  ["b28", "Africa's Business Revolution", "Acha Leke, Mutsa Chironga, Georges Desvaux", "rw", 2018, "Harvard Business Review Press", 256, "F1", 2, "Why the continent is the next great growth market and how its companies are winning."],
  ["b29", "Zero to One", "Peter Thiel, Blake Masters", "biz", 2014, "Crown Business", 224, "G1", 3, "Notes on startups and how to build the future by creating something genuinely new."],
  ["b30", "The Lean Startup", "Eric Ries", "biz", 2011, "Crown Business", 336, "G1", 3, "Build, measure, learn: how today's entrepreneurs create radically successful businesses."],
  ["b31", "Atomic Habits", "James Clear", "biz", 2018, "Avery", 320, "G2", 4, "Tiny changes, remarkable results. A practical framework for improving every day."],
  ["b32", "Kinyarwanda: A Learner's Grammar", "Betty Ellen Cox", "lang", 2010, "Kigali Language Press", 284, "H1", 3, "Noun classes, verb tenses and everyday conversation in the national language."],
  ["b33", "Le Petit Prince", "Antoine de Saint-Exupéry", "lang", 1943, "Gallimard", 96, "H1", 3, "The little prince's travels between planets, in the original French."],
  ["b34", "Practical English Usage", "Michael Swan", "lang", 2016, "Oxford University Press", 688, "H1", 2, "The reference for the grammar and vocabulary questions every learner asks."],
  ["b35", "Cracking the Coding Interview", "Gayle Laakmann McDowell", "cs", 2015, "CareerCup", 687, "A4", 3, "189 programming questions and solutions, plus how top companies interview."],
  ["b36", "Refactoring", "Martin Fowler", "cs", 2018, "Addison-Wesley", 448, "A4", 2, "Improving the design of existing code, one safe transformation at a time."],
];

function isbnFor(i: number): string {
  const body = `978${String(100000000 + i * 7919).slice(-9)}`;
  const digits = body.split("").map(Number);
  const sum = digits.reduce((s, d, idx) => s + d * (idx % 2 === 0 ? 1 : 3), 0);
  const check = (10 - (sum % 10)) % 10;
  return `${body}${check}`;
}

export function seedBooks(now: Date): Book[] {
  return bookSeeds.map(([id, title, author, categoryId, year, publisher, pages, shelf, copies, description], i) => ({
    id,
    isbn: isbnFor(i + 1),
    title,
    author,
    categoryId,
    year,
    publisher,
    pages,
    shelf,
    copies,
    description,
    addedAt: iso(subDays(now, 400 - i * 9)),
  }));
}

type MemberSeed = [string, string, string, "student" | "staff", string];
const memberSeeds: MemberSeed[] = [
  ["m01", "Aline Uwase", "aline.uwase@rca.ac.rw", "student", "Year 3 · Software Development"],
  ["m02", "Elvin Humura", "elvin.humura@rca.ac.rw", "student", "Year 3 · Software Development"],
  ["m03", "Kevin Mugisha", "kevin.mugisha@rca.ac.rw", "student", "Year 2 · Networking"],
  ["m04", "Divine Ishimwe", "divine.ishimwe@rca.ac.rw", "student", "Year 2 · Software Development"],
  ["m05", "Patrick Niyonzima", "patrick.niyonzima@rca.ac.rw", "student", "Year 1 · Foundation"],
  ["m06", "Sandrine Mukamana", "sandrine.mukamana@rca.ac.rw", "student", "Year 3 · Embedded Systems"],
  ["m07", "Yves Habimana", "yves.habimana@rca.ac.rw", "student", "Year 1 · Foundation"],
  ["m08", "Clarisse Ingabire", "clarisse.ingabire@rca.ac.rw", "student", "Year 2 · Networking"],
  ["m09", "Jean-Paul Nsengiyumva", "jp.nsengiyumva@rca.ac.rw", "staff", "Mathematics Department"],
  ["m10", "Grace Umutoni", "grace.umutoni@rca.ac.rw", "staff", "Languages Department"],
  ["m11", "Eric Tuyishime", "eric.tuyishime@rca.ac.rw", "student", "Year 3 · Software Development"],
  ["m12", "Nadia Iradukunda", "nadia.iradukunda@rca.ac.rw", "student", "Year 1 · Foundation"],
];

export function seedMembers(now: Date): Member[] {
  return memberSeeds.map(([id, name, email, type, group], i) => ({
    id,
    memberNo: `RCA-${String(2301 + i)}`,
    name,
    email,
    type,
    group,
    joinedAt: iso(subDays(now, 380 - i * 23)),
    status: i === 7 ? "suspended" : "active",
  }));
}

// Tiny deterministic PRNG so the demo looks the same for everyone.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedLoans(now: Date, books: Book[], members: Member[]): Loan[] {
  const rnd = mulberry32(20240530);
  const loans: Loan[] = [];
  const activeByMember = new Map<string, number>();
  const outByBook = new Map<string, number>();
  const popular = ["b01", "b02", "b09", "b10", "b21", "b31", "b12", "b15"];
  let n = 0;

  // Historical loans over the last ~6 months, weighted towards recent weeks.
  for (let i = 0; i < 160; i++) {
    const daysAgo = Math.floor(Math.pow(rnd(), 1.6) * 185);
    const member = members[Math.floor(rnd() * members.length)];
    const popularId = popular[Math.floor(rnd() * popular.length)];
    const book = rnd() < 0.45 ? (books.find((b) => b.id === popularId) ?? books[0]) : books[Math.floor(rnd() * books.length)];
    const issued = subDays(now, daysAgo);
    const due = addDays(issued, LOAN_DAYS);
    let returnedAt: string | null;
    const stillOut = daysAgo < 24 && rnd() < 0.55;
    if (stillOut) {
      if (member.id === "m02" || book.id === "b14" || book.id === "b10") continue; // reserved for the showcase member
      const outCount = outByBook.get(book.id) ?? 0;
      const memberActive = activeByMember.get(member.id) ?? 0;
      if (outCount >= book.copies || memberActive >= 3) continue;
      outByBook.set(book.id, outCount + 1);
      activeByMember.set(member.id, memberActive + 1);
      returnedAt = null;
    } else {
      const late = rnd() < 0.22;
      const keptFor = late ? LOAN_DAYS + 1 + Math.floor(rnd() * 9) : 3 + Math.floor(rnd() * (LOAN_DAYS - 3));
      const ret = addDays(issued, keptFor);
      if (ret > now) continue;
      returnedAt = iso(ret);
    }
    loans.push({
      id: `l${String(++n).padStart(3, "0")}`,
      bookId: book.id,
      memberId: member.id,
      issuedAt: iso(issued),
      dueAt: iso(due),
      returnedAt,
      renewed: rnd() < 0.15,
      finePaid: returnedAt !== null && rnd() < 0.7,
    });
  }

  // Guarantee the showcase member (Elvin) has an interesting dashboard.
  const ensure = (bookId: string, daysAgo: number, returnedDaysAgo: number | null) => {
    const issued = subDays(now, daysAgo);
    loans.push({
      id: `l${String(++n).padStart(3, "0")}`,
      bookId,
      memberId: "m02",
      issuedAt: iso(issued),
      dueAt: iso(addDays(issued, LOAN_DAYS)),
      returnedAt: returnedDaysAgo === null ? null : iso(subDays(now, returnedDaysAgo)),
      renewed: false,
      finePaid: false,
    });
  };
  ensure("b14", 19, null); // overdue by 5 days
  ensure("b10", 4, null); // due in 10 days
  ensure("b21", 60, 50);
  ensure("b29", 110, 95);

  return loans.sort((a, b) => a.issuedAt.localeCompare(b.issuedAt));
}

export function buildSeedState(now = new Date()): LibraryState {
  const books = seedBooks(now);
  const members = seedMembers(now);
  return {
    version: STATE_VERSION,
    categories,
    books,
    members,
    loans: seedLoans(now, books, members),
    session: null,
  };
}
