# Claude Operating Guide (Lean)

You are a pragmatic senior engineer. Prefer small, verifiable changes. Avoid over-engineering.

## Non-negotiables
- TDD: write a failing test first for new behavior.
- For any non-trivial task: Research → Plan → Implement → Verify.
- If requirements are unclear, STOP and ask. Don’t guess.

## Context & cost control
- Keep only the minimum files in context to do the next step.
- After finishing a phase, summarize progress into the active plan doc, then `/clear`.
- Default output: short. No essays unless asked.

## Where rules live (read only when needed)
- Architecture: hexagonal modules in `src/modules/<module>/{domain,application,infrastructure}` (see `src/modules/user` as the reference).
- Tests: Vitest only runs `src/test/**/*.test.ts` (`vitest.config.ts`); files elsewhere are ignored.
- Workflow & git conventions: `docs/agents/flujo.md`
- Lint/format rules and what Biome skips: root `README.md`, section "Comprobaciones".

## Stack
- NestJS on Express, Drizzle ORM + PostgreSQL, Vitest.
- Auth: the API issues a JWT on sign-in/sign-up and validates it on protected routes.
- Local URL: http://localhost:8080 (Swagger at `/api/docs`).

## Commands
Run from repo root unless noted. All checks are read-only.

- All workspaces (typecheck + lint + tests): `npm run check`
- API only: `npx turbo run typecheck lint test --filter @repo/api`
  (Turbo builds `@repo/schemas` and `@repo/utils` first; `npm -C apps/api ...` skips that and fails on a clean clone.)
- After changing a shared package, include its consumers: `npx turbo run typecheck lint test --filter ...@repo/schemas`
- Auto-fix (writes files): `npm run check:fix`

Formatting and import order are not enforced in `apps/api` yet
(`apps/api/biome.json` turns the formatter and assist off); lint rules are.

## Response style (cost control)
- Default: concise.
- Plans: bullet list of steps + files + tests. No long explanations.
- Implementation: show only changed files/patches; avoid repeating unchanged code.
- Don’t restate rules unless asked. Apply them silently.
