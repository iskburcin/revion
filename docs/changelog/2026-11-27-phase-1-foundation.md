# 2026-11-27 — Phase 1 foundation

## Agent workflow
- **Design round:**
  - Security wrote `docs/security/threat-model-phase-1.md`: 14 STRIDE threats and 31 requirements.
  - DBA wrote `docs/architecture/data-model.md`: the IndexedDB v1 schema, the PostgreSQL model, the KVKK retention table and backups.
  - DevOps wrote `docs/devops/infrastructure.md`: phase-1 deployment, the phase-2 topology in Türkiye, the Lightsail/Cloudflare/KVKK trade-offs and the e-mail options.
- **Implementation:** done by the orchestrator, following the frontend/backend role rules.
- **Verification:** tester and security review the finished code. Their findings and fixes are recorded below.

## Added
- Monorepo: pnpm + Turborepo, strict TypeScript, shared ESLint, Prettier, `.editorconfig`.
- `@revion/logger`: structured logs, deep PII redaction, e-mail/phone masking, correlation ids, console and memory transports.
- `@revion/schemas`: door, blog and site schemas, data-driven form definitions, and lead validation shared by the UI and the future API.
- `@revion/storage`: per-door upload policies, a magic-byte registry (11 kinds), file validation, safe object keys, the `StorageProvider` port, an in-memory adapter and the presigned-upload client for phase 2.
- `apps/web`:
  - Lobby and three door pages, 3 stepper forms, the blog (5 TR + 5 EN guides), the contact page with click-to-load Google Maps and social links, a WhatsApp button and share buttons.
  - KVKK page with "Verilerimi sil" (delete my data) and a draft opt-out; offline page; manifest; sitemap; robots; JSON-LD.
  - Offline drafts in IndexedDB (answers and files) with PII stripping on github.io, re-validation on restore, a 30-day expiry and an outbox.
  - Service worker: full precache, network-first navigations, an offline fallback, update prompt and kill switch.
  - Postbuild: per-page hashed CSP, `.nojekyll`, flattened RSC segment files, the precache manifest.
- CI/CD: `.github/workflows/ci.yml` runs lint, typecheck, coverage, audit, build, a CSP guard, Playwright e2e with axe, and deploys to Pages. Actions are pinned by SHA; Dependabot is configured.
- Docs: ADR-0001…0006, architecture overview, testing guide, package READMEs, CLAUDE.md, agent definitions.

## Review round (tester + security agents)
**Tester:** web coverage was 59.6 % lines, below the 75 % threshold, so CI would have failed. Added `lib.test.ts`, `components.test.tsx` and extra stepper tests, and added `src/hooks` to the coverage scope. Web coverage is now about 89 % lines, 77 % branches and 82 % functions. Totals: 121 unit/component tests and 26 e2e tests (desktop and mobile), all passing.

**Security** reported 18 findings: 1 high, 7 medium, 10 low.

Fixed:
- **HIGH:** the outbox stored PII on github.io. PII is now stripped from outbox payloads when `persistPii` is false.
- **Files:** stored only when drafts are allowed and the origin may hold PII; `attachments` is now marked `pii`. Local copies are deleted after submit. Outbox entries and files older than 30 days are purged.
- **Demo submit wording:** the success screen now says "saved on this device, not sent" and points to phone/WhatsApp.
- **Form privacy notice:** an in-form notice links to the privacy settings. Opting out clears stored data.
- **Presigned upload client (phase 2):** validates the API response, requires an allow-listed upload origin, and never sends the original file name.
- **`fileRefSchema`:** bounded fields; kind pattern; no control, bidi or zero-width characters.
- **Logger:** also redacts `filename`, `lat`, `lng` and `ip`; the production default level is now `warn`.
- **File names:** bidi and zero-width characters stripped. An empty MIME type is accepted only for DWG and HEIC. DWG requires version digits.
- **Draft records:** shape-checked on restore.
- **References:** use `crypto.getRandomValues`.
- **CSP:** `form-action 'none'`; `media-src` dropped. CI fails if any page lacks a CSP.
- **Service worker:** exact base-path match; range requests bypass the cache.
- **Markdown:** protocol-relative links blocked.
- **CI:** `persist-credentials: false`.

Open (phase 2 / owner):
- A custom domain removes the shared-origin risk entirely (threat model R1).
- Phase 2 must strip MP4/MOV metadata in the worker.
- The API must use `SameSite=Strict` cookies plus an Origin check (CSRF).

## Fixed during development
- An empty multi-choice question showed Zod's raw English message. It now shows the translated "Bu alan zorunlu", and a regression test covers it.
- RSC prefetch 404s on static hosting, fixed with flattened segment copies.
- Server/client boundary: maps URL helpers moved to `lib/maps.ts`.
