# @revion/cms — Admin panel & API

Payload CMS 3 on Next.js 16 + PostgreSQL. Runs as a Node server on infrastructure in Türkiye (ADR-0003, ADR-0007).

```bash
pnpm dev                       # from the repo root: Docker infra + web + cms
pnpm --filter @revion/cms seed # load phase-1 content
open http://localhost:3501/admin
```

## Structure
```
src/
  payload.config.ts      collections, localization (tr/en), S3 storage, email, jobs, endpoints
  env.ts                 Zod-validated environment (fails fast)
  access/roles.ts        owner / editor / sales / field access rules
  collections/           Doors, Packages, ServiceCategories, BlogPosts, Media,
                         FormDefinitions, Leads, LeadFiles, Users, AuditLogs
  globals/SiteSettings   brand, contact, map, social
  fields/                shared field factories; encryptedText / encryptedJson (AES-256-GCM)
  hooks/audit.ts         append-only audit trail (field names only)
  endpoints/public.ts    /api/lead-intake, /api/uploads/presign|complete, /api/health
  services/              LeadIntakeService, UploadService, ScanService (ports); LeadNotifier port with
                         LoggingLeadNotifier only (no notification channel yet, S24 / ADR-0018)
    adapters.ts          Payload / S3 / SMTP adapters
    container.ts         composition root
  lib/                   crypto, http (CSRF/CORS/errors), rate-limit, clamav client, logger
  jobs/scan-upload.ts    quarantine → ClamAV → clean (runs every minute)
  migrations/            production migrations (applied on boot)
  seed/run.ts            idempotent seed from packages/content/src
```

## Security notes
- Leads can be created only through `/api/lead-intake`. It checks the Origin allow-list, applies a rate limit, validates with the shared schemas and is idempotent on `clientFormId`.
- PII columns are encrypted at rest, and phone/e-mail get blind indexes for duplicate search. **Back up `LEAD_ENCRYPTION_KEY` separately**: losing it means losing the contact data.
- Every single-lead read is audited. Audit logs cannot be edited or deleted through the app.
- Customer files live in a private bucket and are never public.

## Tests
`pnpm --filter @revion/cms test` covers crypto, rate limiting, HTTP helpers, the ClamAV protocol (against a fake clamd), access rules, lead intake, uploads and scan.
End-to-end: `node scripts/smoke-api.mjs` against the running stack.
