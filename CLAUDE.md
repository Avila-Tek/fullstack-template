# CLAUDE.md (Monorepo Root)

This file defines **how Claude should work in this Turborepo monorepo**.
It applies repo-wide to `apps/*` and `packages/*`.

> If a subfolder has its own `CLAUDE.md`, follow the **more specific** rules there.

---

## Repo overview

**Turborepo + npm workspaces** monorepo.

```
.
├── apps/
│   ├── client/         # Next.js app (end-user), port 3002
│   ├── admin/          # Next.js app (admin), port 3001
│   └── api/            # NestJS API, port 8080
├── packages/
│   ├── auth/           # Auth domain model, hooks and role guards for the frontends
│   ├── ui/             # shadcn/ui components + Tailwind tokens/utilities
│   ├── schemas/        # Zod schemas + shared DTO types
│   ├── services/       # Shared service clients/adapters built on schemas
│   ├── utils/          # Shared helpers (no framework coupling)
│   ├── feature-flags/  # Feature flags
│   └── typescript-config/ # Shared tsconfig presets
├── biome.json
├── turbo.json
└── package.json
```

**Monorepo rule of thumb**

- If something is used by **2+ apps**, it belongs in `packages/*`.
- Keep apps thin: routes/pages + wiring; shared foundations live in packages.

---

## Stack

### Frontends

- **Next.js (v16)** (App Router; SSR/RSC when applicable)
- **React**
- **TypeScript** (strict)
- **Tailwind CSS**
- **shadcn/ui** + **Lucide React**
- **React Hook Form**
- **React Query** (`@tanstack/react-query`)

### Backend

- **TypeScript, Node 24.23.0 (`engines`: `^24.23.0`)**
- **NestJS** on Express (`@nestjs/platform-express`)
- **Drizzle ORM + PostgreSQL**
- **Vitest**
- **Auth:** the API issues a JWT on sign-in/sign-up; the frontends keep it in a session cookie that `proxy.ts` reads to protect private routes

### Platform / tooling

- **Turborepo**
- **npm workspaces**
- **Biome** (lint/format)

---

## How Claude should work

### Research → Plan → Implement → Validate

- **Research**: read relevant files and follow existing patterns.
- **Plan**: write a short plan (steps + files + risks).
- **Implement**: smallest consistent change set.
- **Validate**: run the checks below.

### Development cycle (must follow)

1. **Before writing any code**, produce a plan and **ask the user for permission** to execute it.
2. After implementing, run `npm run check`: typecheck, lint and tests in every
   workspace. It is read-only and never rewrites files.
3. If lint reports formatting or import order, run `npm run check:fix` (the only
   command that writes), then `npm run check` again.
4. For a single workspace:
   - `npx turbo run typecheck lint test --filter @repo/<api|client|admin|auth|feature-flags|schemas|services|ui|utils>`
   - After changing a shared package, prefix `...` to include everything that depends on it: `--filter ...@repo/schemas`
5. **Never** start a dev server or `curl` local endpoints.

Lint is Biome (`biome check`: rules, formatting and import order). What it
skips on purpose is listed in the README, section "Comprobaciones".

---

## Repo-wide conventions

### General

- **Camel-case** for directories and files.
- **Minimal comments** (only “why”, not “what”).
- Prefer **tests as documentation**.

### TypeScript

- **No `any` / `as any`**.
- Prefer **interfaces** for object shapes; use `type` for unions/mapped types.
- Public functions: **explicit return types**.
- Prefer **function declarations** and **named functions**.
- Prefer **async/await** over `.then()`.
- Use **Zod** for runtime validation at boundaries.
- Avoid barrel re-exports (`index.ts`) that hide boundaries.

---

## Where to look next (progressive disclosure)

When working on a task, open the most relevant nested guide(s) below before coding:

- **app/client**: `apps/client/CLAUDE.md`
- **app/admin**: `apps/admin/CLAUDE.md`
- **app/api**: `apps/api/CLAUDE.md`

---

## Agent skills

### Issue tracker

Issues, specs and Wayfinder maps live as GitHub issues in `Avila-Tek/fullstack-template`. See `docs/agents/issue-tracker.md`.

> In a project created from this template, this still points to the template's
> repo until someone changes it. Do not create, triage or delegate issues until
> this line and the "Este repo" section of `docs/agents/issue-tracker.md` name
> the project's own repo (README, "Iniciar un proyecto desde la plantilla").

### Triage labels

Five canonical triage states plus the `rol:*` triad for decision tickets. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### Workflow

How a requirement runs from the Wayfinder map to delivery tickets. See `docs/agents/flujo.md`.
