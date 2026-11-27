# ADR-0001 — Monorepo and technology stack

- Status: accepted (2026-11-27, owner approved the stack)
- Deciders: Burçin (engineer), Claude agents (devops, frontend, backend)

## Context
One web app today, an admin/CMS and workers in phase 2. Validation rules, content types, logging and file policies must be shared between them without copy-paste.

## Decision
- **pnpm workspaces + Turborepo**, TypeScript `strict` everywhere.
- Internal packages ship TypeScript source (`exports: ./src/index.ts`) and are transpiled by consumers — no package build step (KISS).
- `apps/web`: Next.js 16 (App Router), Tailwind CSS 4, next-intl, next-themes, React 19.
- Shared packages: `@revion/schemas` (Zod 4), `@revion/logger`, `@revion/storage`, `@revion/config`.
- Tests: Vitest (+ Testing Library, jsdom, fake-indexeddb), Playwright + axe for e2e/a11y.
- Phase 2: Payload CMS 3 + PostgreSQL 16 + MinIO + ClamAV + Redis in Docker.
- A shared `packages/ui` is **deferred** until a second app needs the components (YAGNI); components live in `apps/web/src/components/ui` meanwhile.

## Consequences
+ One change = one PR across packages; Turborepo caches unchanged packages in CI.
− Consumers must list internal packages in `transpilePackages`.
