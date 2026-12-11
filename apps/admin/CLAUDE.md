# CLAUDE.md — apps/admin (Frontend)

## What we’re building

A **Next.js 16 (App Router)** frontend inside a Turborepo monorepo. Optimize for:

- **Fast UX** (Web Vitals, minimal client JS)
- **Maintainability** (clear boundaries, feature-first structure)
- **Type safety** (strict TS + Zod validation)

## Primary stack

- **Next.js 16** (SSR/RSC, App Router)
- **React**
- **TypeScript** (strict)
- **Tailwind CSS**
- **shadcn/ui** (via our shared UI package when available)
- **@tanstack/react-query** (server-state caching)
- **react-hook-form + zod** (forms + validation)
- **Auth:** JWT issued by the NestJS API (`apps/api`), not better-auth.

Repo tooling (already configured): **Turborepo**, **npm workspaces**, **Biome**.

Local URL: http://localhost:3001 (`npm run dev -- --filter=@repo/admin` from the repo root). The API runs on http://localhost:8080.

---

## Workflow guardrails

Follow **Research → Plan → Implement → Validate**.

1. **Research**: read existing code + patterns first.
2. **Plan**: write a short plan (steps + files to touch + risks) and ask for approval.
3. **Implement**: smallest consistent change.
4. **Validate**: `npx turbo run typecheck lint test --filter @repo/admin`, or `npm run check` from the repo root.

**Never** start a dev server or curl a local endpoint.

---

## Non‑negotiables (quick rules)

- **Prefer Server Components**. Add `'use client'` only when needed (browser APIs, local interactive state).
- **One React component per file**.
- **camel-case** for files & folders.
- **No barrel exports** (`index.ts`) as an export aggregator.
- **Absolute imports** via `@/` (avoid deep relative paths).
- **No `any` / `as any`**.
- Keep feature code **inside its feature**; don’t import one feature from another.
- If logic grows inside a component, **extract** to a helper or hook.

---

## Where to look next (progressive disclosure)

When working on a task, open the most relevant nested guide(s) below before coding:

- **Architecture & boundaries**: `agent_docs/architecture.md`
- **UI/styling (shadcn, Tailwind, accessibility)**: `agent_docs/shadcn.md`
- **Code standards (short + strict)**: `agent_docs/codeStandard.md`
- **Performance & Web Vitals**: `agent_docs/perfomance.md`
- **Testing**: `agent_docs/test.md`

---

Data Fetching

- Use TanStack React Query to handle global state and data fetching.
- Prefetch the query in a Server Component, as the users example does:

  ```tsx
  // src/app/examples/users/page.tsx (resumido)
  import { usersPaginationQueryOptions } from '@/src/features/userManagement/application/queries/useUsers.query';
  import { getQueryClient } from '@/src/lib/get-query-client';
  import { UsersQuery } from './users-query';

  export default async function Page() {
    const queryClient = getQueryClient();

    void queryClient.prefetchQuery(
      usersPaginationQueryOptions({ page: 1, perPage: 10 })
    );

    return <UsersQuery page={1} perPage={10} />;
  }
  ```

  The full example, with search params validated by Zod, is `src/app/examples/users/page.tsx`; its query options live in `src/features/userManagement/application/queries/useUsers.query.ts`.

- Implement validation using Zod for schema validation.

Security and Performance

- Implement proper error handling, user input validation, and secure coding practices.
- Follow performance optimization techniques, such as reducing load times and improving rendering efficiency.
