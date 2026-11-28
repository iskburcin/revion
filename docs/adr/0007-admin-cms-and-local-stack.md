# ADR-0007 — Admin panel (Payload CMS) and the Docker-based local stack

- Status: accepted (2026-11-28)
- Context: the owner asked that a single `pnpm dev` (or `pnpm web`) starts every Docker service, and that the admin infrastructure exists.

## Decision

### Admin / API: `apps/cms` (Payload CMS 3.94 on Next.js 16, PostgreSQL)
- **Collections:**
  - Content: Doors, Packages, ServiceCategories, BlogPosts (drafts + versions), Media (public bucket).
  - Leads: FormDefinitions (JSON validated by `formDefinitionSchema`, immutable once used), Leads, LeadFiles.
  - Admin: Users (roles owner/editor/sales/field), AuditLogs (append-only).
  - Global: SiteSettings.
- **Localization:** `tr` (default) and `en` with fallback. The admin UI is in Turkish and English.
- **Public API, website-facing:**
  - `POST /api/uploads/presign` and `POST /api/uploads/complete` for direct-to-MinIO uploads.
  - `POST /api/lead-intake` for idempotent lead submission.
  - `GET /api/health`.
  - Each public endpoint checks the Origin allow-list (CSRF), applies CORS and a per-IP rate limit, and validates with the shared Zod schemas. Errors are mapped to safe responses.
  - Generic REST `create` on leads and lead-files is disabled; they can only be created through these endpoints.
- **KVKK:**
  - Name, phone, e-mail and free-text answers are encrypted with AES-256-GCM. Phone and e-mail also get a blind HMAC index for duplicate detection.
  - Every single-lead read and every staff change is audited (field names only, never values).
  - Notification e-mails carry only the reference and door. Leads get `purgeAfter` = 180 days (TODO: lawyer).
- **Files:** the presign → MinIO quarantine → Payload job (`scanUpload`, every minute) pipeline runs magic bytes, then ClamAV, then a sharp re-encode, before the file moves to `clean/`. The pipeline fails closed (ADR-0004).
- **Ports and adapters:** `LeadIntakeService`, `UploadService` and `ScanService` depend on `LeadStore`, `UploadStore`, `ObjectStorage`, `VirusScanner` and `LeadNotifier`. The Payload, S3, clamd and SMTP adapters are wired only in `services/container.ts`.
- **Database schema:** pushed automatically in development; versioned migrations (`src/migrations`) in production, applied on boot.

### Local stack (`infra/docker-compose.yml` + `scripts/dev.mjs`)
- **`pnpm dev` / `pnpm web`:**
  1. Checks Docker.
  2. Creates `apps/cms/.env` with random secrets.
  3. Starts postgres, redis, minio and mailpit, waiting on healthchecks.
  4. Runs minio-init (buckets, a 1-day lifecycle on `quarantine/`).
  5. Starts clamav without blocking.
  6. Runs web (`:3500`) and cms (`:3501`) on the host with hot reload.
- **`pnpm dev:docker`:** the same stack with the web (nginx) and cms (Next standalone) images.
- **Ports:** every port binds to `127.0.0.1` only. Web and cms use 3500/3501 and Mailpit uses 8026, so they don't collide with other local projects already holding 3000/8025.
- **MinIO image:** MinIO stopped publishing images in 2025, so local dev uses the frozen `bitnamilegacy/minio:2025.7.23`. Production object storage is an open decision: a self-built MinIO image, SeaweedFS/Garage, or a Turkish S3 provider. Only the S3 API is used, so switching is configuration only.

## Consequences
- One command starts everything, the same topology later runs on a server in Türkiye, and the admin opens pre-seeded (`pnpm seed`).
- The first admin user is created at `/admin/create-first-user`. In production, create it right after the first deploy and put `/admin` behind an IP allow-list or Cloudflare Access.
- The in-memory rate limiter only works on a single instance. A Redis adapter is needed before scaling out (Redis is already in the stack).
- Admin 2FA (TOTP) is not built into Payload. It is planned as a plugin or behind Cloudflare Access.
