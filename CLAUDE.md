# ZARF Akustik (formerly Revion) — Project Guide

Website for **ZARF Akustik** — *Mekanik ve Yapı Akustiği | Ses ve Titreşim İzolasyonu Projelendirme ve Uygulama* (Karacabey/Bursa).
**Rebrand 2026-12-20:** the brand rules in [`docs/brand/zarf-akustik.md`](docs/brand/zarf-akustik.md) override older Revion docs (banned word "Mühendislik", no absolute claims, 3 service doors, bordeaux accent, payment-badge flag). Code identifiers were renamed in Z0 (ADR-0019): packages `@zarf/*`, DB/buckets/IndexedDB `zarf`. The old name may appear only in history (ADRs, migrations) and the legacy clean-up code; `apps/web/test/brand-guard.test.ts` enforces it.
Owner/engineer: Burçin (`iskburcin`). Client: Burçin's brother. Repo is public on GitHub (`iskburcin/zarf-akustik`, formerly `iskburcin/revion`; GitHub redirects the old name).

## Monorepo layout
```
apps/web            Next.js (App Router), static export → GitHub Pages (phase 1); talks to apps/cms when NEXT_PUBLIC_API_URL is set
apps/cms            Payload CMS 3 admin panel + public API (Node server, Postgres, MinIO, ClamAV)
infra/              docker-compose for the local stack (and future production topology)
scripts/dev.mjs     one-command dev orchestration (Docker infra + apps)
packages/content    Phase-1 content as typed data (doors, forms, knowledge centre, site) — web build + CMS seed
packages/schemas    Zod schemas + domain types (single source of truth for validation & content shape)
packages/logger     Structured logger (pino-compatible API, PII redaction, correlation ids)
packages/storage    File storage abstraction: upload policy, validation (magic bytes), providers
packages/config     Shared tsconfig / eslint / vitest presets
docs/               Architecture, ADRs, security, devops, testing, questions
.claude/agents/     Sub-agent roles: security, devops, backend, frontend, tester, dba, ux-content
```

## Commands
- `pnpm install` — install
- `pnpm dev` / `pnpm web` — Docker infra (postgres, redis, minio, mailpit, clamav) + web http://localhost:3500 + admin http://localhost:3501/admin
- `pnpm dev:docker` — everything in containers · `pnpm infra:down|reset|logs`
- `pnpm seed` — load phase-1 content into the CMS · `node scripts/smoke-api.mjs` — API end-to-end check
- `pnpm build:web` — static export (`apps/web/out`) · `pnpm build` — all apps
- `pnpm test` — all unit/component tests (Vitest)
- `pnpm lint` / `pnpm typecheck`
- `pnpm --filter @zarf/web test:e2e` — Playwright smoke tests against the static export

## Engineering rules (apply to every change)
1. **SOLID / DRY / KISS / YAGNI.** One responsibility per module. Depend on interfaces (ports), inject adapters.
2. **Validation lives in `packages/schemas` only.** Forms and (phase 2) server handlers import the same schema.
3. **Content is data.** Door pages, packages, form steps, knowledge-centre articles are typed data under `packages/content/src`, loaded through a `ContentRepository`, so phase 2 can swap in the CMS.
4. **Every user-facing string is translated** (`apps/web/messages/{tr,en}.json`). `tr` is the default locale.
5. **Logging is mandatory** for every service/adapter via `@zarf/logger` (`createLogger({ module })`). Never log PII.
6. **Tests accompany every change** (Vitest unit/component; Playwright for flows). Bug fix ⇒ regression test.
7. **Docs accompany every change**: package README, `docs/` page, and an ADR in `docs/adr/` for decisions.
8. `apps/web` stays a static export (no server actions/middleware/API routes); server logic lives in `apps/cms` behind ports (services/*) with adapters wired in `services/container.ts`.
9. KVKK: personal data must stay on Turkish infrastructure (ADR-0003). Third-party embeds are click-to-load.
10. Public API endpoints: Origin allow-list + rate limit + shared-schema validation; never create leads via generic REST.
11. **Responsive by design, every item.** Every page, component and state (menus, cards, stepper, file list, dialogs, tables, admin customisations) is designed and implemented mobile-first and must work at **320 px, 375 px, 768 px, 1024 px and ≥1440 px** in portrait and landscape:
    - no horizontal scroll, no clipped/overlapping text, touch targets ≥ 44×44 px, readable type (≥ 16 px body on mobile);
    - layouts use fluid grids/flex + Tailwind breakpoints (`sm md lg xl`), never fixed pixel widths for containers;
    - images/media have intrinsic dimensions and scale (`max-w-full`), long words/URLs wrap (`break-words`);
    - interactive patterns have a mobile variant (e.g. hamburger nav, stacked stepper buttons, bottom-safe floating buttons);
    - a feature is not "done" until it is checked at those widths (Playwright `desktop` + `mobile` projects, plus a screenshot review at 320 px for new screens).

## Feature workflow (agents)
1. **Design** — relevant agents review the plan (security always; dba for persisted data; devops for build/deploy).
2. **Implement** — backend/frontend agents (or the orchestrator) implement.
3. **Verify** — tester runs/extends tests; security reviews the diff.
4. **Document** — update README/docs/ADR; record results in `docs/private/changelog/` (gitignored, owner-only). Private user guide + developer docs live in `docs/private/{user-guide,developer}` — keep them in sync (DB schema: `node scripts/db-docs.mjs`).
