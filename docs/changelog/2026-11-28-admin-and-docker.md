# 2026-11-28: Admin panel (Payload CMS) and Docker-based local stack

## Added
- **`infra/docker-compose.yml` and `scripts/dev.mjs`:**
  - `pnpm dev` / `pnpm web` start postgres, redis, minio (buckets plus a quarantine lifecycle rule), mailpit and clamav, then web (:3500) and cms (:3501) with hot reload.
  - `pnpm dev:docker` runs the whole stack in containers.
  - `pnpm infra:up|down|reset|logs`; `pnpm seed`.
- **`apps/cms`, Payload CMS 3.94 on PostgreSQL:**
  - Collections: Doors, Packages, ServiceCategories, BlogPosts, Media, FormDefinitions, Leads, LeadFiles, Users (4 roles), AuditLogs; plus the SiteSettings global.
  - TR/EN localization, TR/EN admin UI.
  - Encrypted PII with blind indexes.
  - Audit trail covering single reads, list reads, changes and deletes.
- **Public API:**
  - `POST /api/uploads/presign` and `POST /api/uploads/complete` (direct-to-MinIO uploads).
  - `POST /api/lead-intake` (idempotent).
  - `GET /api/health`.
- **Background jobs:**
  - `scanUpload` (every minute): magic bytes, then ClamAV, then a sharp re-encode, then the file moves to `clean/`.
  - `purgeExpired` (daily): retention deletes, including objects.
- **Website:** `HttpLeadService` (used when `NEXT_PUBLIC_API_URL` is set) uploads files and submits leads to the API. The success screen distinguishes "sent" from the "saved on this device" demo, and CSP `connect-src` is derived from the API/storage origins.
- **Dockerfiles:** `apps/cms` (Next standalone, non-root) and `apps/web` (unprivileged nginx with security headers in every location).
- **Shared code:** `packages/schemas/src/api.ts` holds the request/response contracts and the shared `createLeadReference`.
- **Production setup:** the initial production migration; `node scripts/smoke-api.mjs` for end-to-end API checks.
- **CI:** new `integration` job (Docker stack, seed, smoke test) and `docker` job (image builds); Pages now uses `build:web`.
- **Docs:** ADR-0007, `docs/devops/local-development.md`, `apps/cms/README.md`.

## Verified
- Unit tests: logger 14, schemas 12, storage 29, cms 33, web 75 (163 total), all passing. Lint and typecheck are clean.
- Smoke test against the live stack: all 10 checks pass.
- A real browser submitted both the homeowner form (PNG) and the contractor form (PDF). The uploads went to MinIO and came back clean from ClamAV, and the leads were created with encrypted PII; I checked the encryption directly in Postgres. The notification e-mail arrived in Mailpit with no PII.

## Problems found and fixed during verification
- `/api/leads/submit` collided with Payload's `leads` REST route; renamed to `/api/lead-intake`.
- The encrypted JSON field stored a plain string, which Payload's JSON validation rejected. It now uses an `{ enc }` envelope (regression test added).
- The upload client used `credentials: 'include'`, which the browser's CORS check blocked. It now uses `omit` (regression test added).
- Retries created duplicate leads; the form session now reuses one stable `clientFormId`. Concurrent duplicates are resolved through the unique constraint.
- MinIO stopped publishing images, so local dev uses the frozen `bitnamilegacy/minio`. Ports moved to 3500/3501/8026 to avoid another local project.
- Docker builds failed on IPv6 and flaky downloads; fixed with IPv4-first DNS, pnpm installed via npm, and retries.

## Security review (security agent): 19 findings
**Fixed:**
- **H1 file hijacking:** uploads are bound to a per-session UUID `draftId`, and a lead can claim only matching, non-rejected files, otherwise it gets a 422.
- **H2:** the shared draft cap is gone (per-session ids).
- **H3:** the rate-limit key comes only from the trusted proxy hop (`TRUSTED_PROXY_HOPS`).
- **M4:** Payload CORS/CSRF are limited to the admin origin.
- **M5:** KVKK evidence fields are immutable server-side.
- **M6:** list reads and deletes are audited.
- **M7:** a retention purge job runs, and deleting a lead or file removes its objects.
- **M11:** bodies over the limit are rejected from `Content-Length` before parsing.
- **L12:** `enc:`-prefixed input is rejected.
- **L13:** only owners can remove `pii` flags.
- **L14:** only the first user becomes owner; roles are required for everyone else.
- **L15:** dev defaults apply only with an explicit `NODE_ENV`.
- **L16:** nginx headers are applied in every location.
- **L17:** the lifecycle rule step now fails loudly.
- **L18:** the stable idempotency key (see above).
- **L19:** GraphQL is disabled.

**Open (tracked for phase 2b, listed in ADR-0007):**
- **M8:** HEIC, video and PDF metadata are not stripped yet. Files stay private, but an ffmpeg/libheif worker is needed.
- **M9:** the scan job runs inside the API process. It should move to a sandboxed worker container with no network, no encryption key and limited S3 credentials.
- **M10:** MinIO root credentials are used in dev. Production needs least-privilege service users.
- **Bot protection:** honeypot and rate limit are in place; a captcha (ALTCHA or Turnstile) is pending a KVKK decision.
- **Admin hardening:** TOTP 2FA, and putting `/admin` behind an IP allow-list or Cloudflare Access.
- **Downloads:** a signed-download endpoint with `Content-Disposition: attachment` and an audit entry.
