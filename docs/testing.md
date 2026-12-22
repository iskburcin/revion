# Testing

| Layer | Tool | Where | Run |
|---|---|---|---|
| Unit | Vitest | `packages/*/test`, `apps/web/test` | `pnpm test` |
| Component | Vitest + Testing Library + jsdom + fake-indexeddb | `apps/web/test/*.test.tsx` | `pnpm test` |
| E2E / smoke | Playwright (Chromium desktop + Pixel 7) on the static export | `apps/web/e2e` | `pnpm --filter @zarf/web test:e2e` (after `pnpm build`) |
| Accessibility | axe-core (WCAG 2.0/2.1 A & AA) | `apps/web/e2e/site.spec.ts` | same as e2e |
| SEO and address audit | `apps/web/scripts/seo-audit.mjs` on the static export (ADR-0027) | CI job `build` | `pnpm --filter @zarf/web seo:audit` (after `pnpm build:web`, same `NEXT_PUBLIC_*`) |
| CMS unit | Vitest (fake clamd over TCP, fake stores) | `apps/cms/test` | `pnpm --filter @zarf/cms test` |
| API integration | `scripts/smoke-api.mjs` against the Docker stack | CI job `integration` | `pnpm dev` then `node scripts/smoke-api.mjs` |
| Coverage | v8 | per package | `pnpm test:coverage` (thresholds: packages 90 % lines, web 75 %) |

## What is covered
- **logger:** levels, deep PII redaction, e-mail/phone masking, circular data, child bindings, error serialisation, broken transports.
- **schemas:** form definitions (duplicate ids), step/lead schemas for every field type, i18n error keys, honeypot, content schemas. Includes the regression test for the multi-choice "required" message.
- **storage:** magic bytes for all 11 kinds, disguised files (HTML as `.jpg`, JPEG as `.png`, SVG), size/count/total limits, object keys, file-name sanitising, in-memory provider, presigned upload flow including failure modes.
- **web:**
  - **Content:** content integrity (every door has a form, every guide link resolves).
  - **KVKK:** every `pii` field is redacted by the logger.
  - **Offline storage:** persistence policy, draft strip/sanitise/restore/expiry/version drop, the IndexedDB stores, local file storage, "clear my data".
  - **Leads:** lead validation, and that a submitted lead leaves nothing in the browser.
  - **Markdown:** safe rendering, with no HTML and no `javascript:` links.
  - **Postbuild:** CSP hashing and injection, the precache manifest, segment flattening.
  - **Stepper:** validation, focus management, guides, draft restore after a remount, full submit.
- **e2e:** root redirect, door-specific content, language switch, a persisted dark theme, the CSP meta tag, click-to-load maps, draft surviving a reload, real versus disguised uploads surviving a reload, the section order and pre-filled form links of each service page, and axe on the main pages (home, the three service pages, technical systems, process, form, blog, contact).

## Rules
- Test behaviour through public APIs; no UI snapshots.
- Every bug fix starts with a failing regression test.
- Unit tests pin the address variables in `apps/web/vitest.config.ts`, so a deploy base path in the environment does not change them.
- No network in unit tests (fetch is injected); deterministic time via injected clocks.
- Known jsdom limitation: Blobs lose their bytes through fake-indexeddb's structured clone. Byte round-trips are verified in the Playwright upload test instead.
