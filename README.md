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
src/
├── app/
│ ├── (auth)/ # login, signup — unauthenticated routes
│ ├── (app)/ # dashboard, household, expenses, activity, settings
│ └── api/ # route handlers (used where server actions don't fit)
├── components/
│ ├── ui/ # shadcn/ui primitives
│ └── shared/ # app-specific reusable components
├── server/
│ ├── actions/ # server actions — thin, delegate to services
│ ├── services/ # business logic, incl. ALL financial calculations
│ └── auth/ # Auth.js configuration
├── lib/
│ ├── prisma.ts # Prisma client singleton
│ ├── env.ts # zod-validated environment variables
│ └── utils.ts # cn() helper for shadcn/ui components
└── types/

tests/
├── unit/ # e.g. split-calculation math
├── integration/ # e.g. create household → add expense → check balance
└── e2e/ # Playwright, added in a later phase

**Rule this structure enforces:** all financial logic lives in
`server/services` (backed by `lib/money.ts`, added in Phase 4). Components
render results — they never calculate a split or a balance themselves.

---

## Development approach

This project is being built in phases — foundation → auth → households →
expenses → balances → recurring bills → activity/notifications → receipts →
analytics → polish → security audit → deployment. Each phase ships complete
and tested before the next one starts. See the Phase 0 planning notes for
the full roadmap and definition of done per phase.

---

## Status

🚧 **Phase 1 — Project foundation.** Auth, households, and expenses are not
yet implemented.