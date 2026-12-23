# RCA PHP projects · Library Management System

## Live demo

**https://library-management-system-chi-one.vercel.app**

This repository is a dump of several PHP/MySQL school projects from Rwanda Coding Academy
(logbook registry, CRUD exercises, HR/payroll apps, a hostel site, and more). None of them can run
on Vercel as-is, because they need an Apache + PHP + MySQL host.

The `web/` folder is a modern re-implementation of the **Library Management System** as a
Next.js app: searchable catalogue, book detail pages, member borrowing with due dates, renewals and
fines, a member dashboard, and a librarian side with an issue/return desk, book and member
management, and monthly reports. It runs entirely in the browser in **demo mode**: data is seeded
with realistic library records and persisted to `localStorage`, and the login is a role switch
(member / librarian) that accepts any credentials.

### Run `web/` locally

```bash
cd web
npm install
npm run dev
# open http://localhost:3000
```

Stack: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Recharts, lucide-react, date-fns.

## Original PHP projects

Each top-level folder is a standalone PHP project. To run one, drop it into a LAMP/XAMPP `htdocs`
folder, import the `.sql` file it ships with (for example `ELVIN_HUMURA/log_db.sql`) into MySQL,
and adjust the database credentials in its `config.php`.
