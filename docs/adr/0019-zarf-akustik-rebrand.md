# ADR-0019: Rebrand Revion → ZARF Akustik (module Z0)

- **Status:** accepted
- **Date:** 2026-12-20
- **Supersedes in part:** ADR-0012 (official logo and contact). Brand rules: [`docs/brand/zarf-akustik.md`](../brand/zarf-akustik.md)

## Context
The client renamed the company to **ZARF Akustik** (domain `zarfakustik.com`). The old name was still used in user-facing copy, the logo, metadata, CMS defaults and e-mails, and as a code identifier in packages, infrastructure, browser storage and the repo name. The new brand rules also ban the word "Mühendislik" and any absolute performance promises.

## Decision
1. **Rename everything in one module (Z0)**, not gradually. Code: `@revion/*` → `@zarf/*`. Infra: compose project, Postgres DB/user, MinIO user and buckets (`zarf-public`, `zarf-private`), dev passwords, image names. Browser: IndexedDB `zarf`, the `zarf:` localStorage/event keys, `zarf-akustik-*` service-worker caches, `self.__ZARF_SW`.
2. **History is not rewritten.** Older ADRs and Payload migrations (the SQL and JSON snapshots) keep the old name. A new migration, `20261220_120000_zarf_rebrand`, changes the column defaults (blog author, site name) and renames existing rows.
3. **Legacy browser data is removed, not migrated.**
   - The IndexedDB database `revion` is deleted on every page load (`legacy-cleanup.ts`, called from `ServiceWorkerManager`). It held only drafts and an outbox that a server never received in phase 1, and deleting it is data minimisation (KVKK).
   - The draft opt-out is carried over to the new key before the policy is resolved.
   - The service worker deletes both `zarf-akustik-*` and `revion-*` caches, and so does the kill switch. "Verilerimi sil" deletes the legacy database too.
4. **The base path follows the repository name in CI** (`format('/{0}', github.event.repository.name)`). The deploy therefore works before and after the GitHub repo is renamed `revion` → `zarf-akustik`. On the custom domain, `vars.BASE_PATH=''` overrides it.
5. **Interim logo.**
   - A geometric "ZARF" (A without a crossbar) over a letter-spaced "AKUSTİK" between thin rules, and a Z app icon.
   - The geometry is defined once, in `@zarf/content` (`brand.ts`), and used by the website and the admin.
   - Module Z1 replaces it with the final vector master and palette.
6. **Brand guard test** (`apps/web/test/brand-guard.test.ts`). It scans the website, content, schema and CMS sources plus the public assets, and fails on:
   - "revion", except lines on an explicit legacy allow-list;
   - any "mühendis" form, or "engineer(ing)" in the English messages;
   - affirmative absolute claims. Questions and explicit negations are allowed.
7. **Company identity** comes from the brief: legal name "Doğukan Işık — ZARF Akustik" and the Runguçpaşa Cad. No:29 address. The old social accounts (`@revion.*`) stay linked, but their handles are no longer displayed until ZARF accounts exist.

## Consequences
- **Local dev:** the stack starts with fresh volumes under the `zarf` compose project (`pnpm dev`, then `pnpm seed`). The old `revion_*` volumes can be removed with `docker volume rm` once nothing needs them.
- **Live preview:** if the GitHub repo is renamed, it moves to `/zarf-akustik/`. GitHub redirects the repository, but **not** the old Pages path. Returning visitors still have the old service worker registered under `/revion/`. Optional clean-up step: publish a tiny `revion` Pages repo serving `docs/devops/sw-kill-switch.js` as `sw.js`, plus a redirect page to the new path.
- **Cache names** use the project-specific prefix `zarf-akustik-`, because Cache Storage is shared by every project on the `github.io` origin.
- **Drafts:** users of the preview lose any locally saved draft once.
- **Follow-ups:** VKN, the domain e-mail, and new social accounts (TODO(abi)).
