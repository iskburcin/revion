# ADR-0005 — Offline drafts and service worker

- Status: accepted (2026-11-27)

## Context
The owner asked that data entered on the site survives a refresh and that the whole site is protected with a service worker. Mobile users on building sites often lose connectivity.

## Decision
**Drafts (IndexedDB `revion`, v1 — see data-model.md)**
- Answers are saved (debounced 400 ms) on every change; selected files are stored as Blobs.
- Drafts carry `schemaVersion` (form version) and `expiresAt` (30 days). Stale/expired drafts are discarded; restored answers are re-validated against the current form schema.
- On `*.github.io` (shared origin) fields flagged `pii` are **not** persisted; on the custom domain they are. Users can opt out per device and "Verilerimi sil" wipes everything (KVKK page).
- ~~Submit moves the draft into the `outbox` in one transaction (outbox pattern) — phase 2 drains it to the API when online.~~ Superseded by ADR-0028: a submitted lead leaves nothing in the browser.
- Fallback to in-memory adapters when IndexedDB is unavailable (private mode).

**Service worker (`public/sw.js`, hand-written)**
- Precache every built page + static asset (manifest generated at build) → full offline browsing after first visit.
- Navigations network-first (4 s timeout) → cache → localized `/offline/` page. Hashed assets cache-first; RSC payloads stale-while-revalidate.
- Never caches non-GET, cross-origin, `/api`, `/admin`, `no-store`, opaque or non-200 responses.
- New versions wait for the user ("Yenile") → no page swap in the middle of a form. Kill switch documented in `docs/devops/sw-kill-switch.js`.

## Consequences
+ Works offline; no lost form progress.
− The SW only runs in production builds (not `next dev`); e2e tests block SWs to stay deterministic.
