# Housemate Wallet

**The operating system for shared living.**

Housemate Wallet replaces the WhatsApp-screenshot-calculator workflow that
most shared households use to track rent, bills, and everyday expenses with
one clean system that always knows: what you owe, what you're owed, and
what's coming up.

---

## Tech stack

| Layer              | Choice                                             |
| ------------------ | -------------------------------------------------- |
| Framework          | Next.js (App Router) + TypeScript                  |
| Styling            | Tailwind CSS + shadcn/ui                           |
| Forms & validation | React Hook Form + Zod                              |
| Database           | PostgreSQL                                         |
| ORM                | Prisma                                             |
| Auth               | Auth.js                                            |
| Server state       | TanStack Query (where it earns its place)          |
| Testing            | Vitest (unit/integration), Playwright (e2e, later) |

---

## Getting started

```bash
npm install
cp .env.example .env
```

Open `.env` and set `DATABASE_URL` to a real PostgreSQL connection string
(a free [Neon](https://neon.tech) database works well for local dev).

```bash
npm run db:generate
npm run dev
```

Visit **http://localhost:3000**.

---

## Available scripts

| Command               | What it does                                                |
| --------------------- | ----------------------------------------------------------- |
| `npm run dev`         | Start the local dev server                                  |
| `npm run build`       | Production build                                            |
| `npm start`           | Run the production build                                    |
| `npm run lint`        | Lint the codebase                                           |
| `npm run format`      | Format with Prettier (writes files)                         |
| `npm run typecheck`   | TypeScript check, no output emitted                         |
| `npm run db:generate` | Generate the Prisma client                                  |
| `npm run db:push`     | Push the schema to the DB (no migration history — dev only) |
| `npm run db:migrate`  | Create a tracked migration                                  |
| `npm run db:studio`   | Open Prisma Studio (visual DB browser)                      |
| `npm test`            | Run unit + integration tests                                |

---

## Project structure
