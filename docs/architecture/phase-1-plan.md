# Phase 1 Plan — UI on GitHub Pages

Status: in progress · Owner decisions recorded 2026-11-27.

## Scope
1. pnpm + Turborepo monorepo, TypeScript strict, ESLint, Vitest, Playwright, GitHub Actions (CI + Pages deploy).
2. `apps/web` — Next.js 16 static export, `next-intl` (tr default, en), `next-themes` dark/light, Tailwind 4.
3. Pages: Lobby (3 doors), Homeowners, Contractors & Architects, Studio & Industrial, Blog (list + post), Contact (Google Maps click-to-load, social links), KVKK/Privacy, Offline page, 404.
4. Multi-step lead forms (one per door) driven by **form definitions as data** + shared Zod schemas; inline guidance notes (airborne vs impact noise, wall type), links to related blog posts.
5. **Draft persistence**: form answers persisted to IndexedDB on every change (debounced) → survive refresh/offline; expire after 30 days; "clear my data" action. Selected files are kept in IndexedDB as Blobs until submit (size-capped) so a refresh does not lose them.
6. **File infrastructure** (`packages/storage`): `UploadPolicy` (allowed types, size limits per door), magic-byte sniffing, safe random object keys, `StorageProvider` port with adapters:
   - `IndexedDbStorageProvider` (phase 1, browser, used by the demo submit flow)
   - `S3StorageProvider` contract + presigned-URL client (phase 2: MinIO/S3 in Turkey)
   - `InMemoryStorageProvider` (tests)
7. **Lead submission** via `LeadService` port; phase 1 adapter stores the submission locally (outbox in IndexedDB) and shows a reference number; phase 2 adapter POSTs to the API. Outbox pattern = offline submissions are queued and retried when online (phase 2).
8. **Service worker / PWA**: hand-written SW, precache of the static shell (manifest generated at build), runtime cache-first for static assets, network-first for pages with offline fallback, never caches POST/API/admin. Web app manifest, install prompt, update notification.
9. **Logging**: `@revion/logger` (browser + node), levels, PII redaction, correlation id per form session; phase 2 ships logs to the server.
10. **Social & maps**: social links/profile cards from config, share buttons on blog posts, Google Maps embed loaded only after click (KVKK/consent), OpenGraph/Twitter meta, JSON-LD (LocalBusiness, Article).
11. Docs + ADRs + tests for every module.

## Out of scope (phase 2+)
Payload CMS/admin panel, PostgreSQL, real uploads to object storage, virus scanning worker, email/SMS notifications, Turnstile server verification.
