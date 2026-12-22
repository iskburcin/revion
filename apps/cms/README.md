# @zarf/cms — Admin panel & API

Payload CMS 3 on Next.js 16 + PostgreSQL. Runs as a Node server on infrastructure in Türkiye (ADR-0003, ADR-0007).

```bash
pnpm dev                       # from the repo root: Docker infra + web + cms
pnpm --filter @zarf/cms seed # load phase-1 content
open http://localhost:3501/admin
```

## Structure
```
src/
  payload.config.ts      collections, localization (tr/en), S3 storage, email, jobs, endpoints
  env.ts                 Zod-validated environment (fails fast)
  access/roles.ts        owner / editor / sales / field access rules
  collections/           Doors, Packages, ServiceCategories, BlogPosts, Media,
                         FormDefinitions, Leads, LeadFiles, Users, AuditLogs,
                         LegalPages, Cases (Z2, ADR-0021), PaymentLinks (Z7, ADR-0024)
  globals/SiteSettings   brand, contact, map, social; activity line, slogan placements,
                         company (tax office, VKN, domain), content flags (ADR-0021)
  fields/                shared field factories; encryptedText / encryptedJson (AES-256-GCM);
                         site-identity.ts (VKN/domain validators, content flag fields)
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

## Content model (Z2, ADR-0021)
- **Doors:** three keys, `mechanical`, `building` and `commercial`. The Z2 migration maps the retired keys (`homeowners`/`projects` → `building`, `engineering` → `commercial`) in every table and writes one audit row per remapped lead.
- **Legal pages (`legal-pages`):** the 9 site-map slugs.
  - Only the owner can set "Avukat onaylı". The public API returns approved texts only.
  - An approved page that is edited goes back to draft. The owner re-approves with a new `version`.
  - Approval is rejected while any locale still contains a `TODO(…)` note (`hasLegalTodo`, Z7).
  - Versions are unlimited (contract evidence).
  - The seed only creates pages that do not exist yet.
- **Cases (`cases`):** illustrative scenarios or real cases. A real case requires `permissionConfirmed`. A phone number or e-mail in the text blocks publishing.
- **Site settings → Bayraklar:**
  - `paymentBadges`, `installments` and the accredited partner are all off by default.
  - A partner is named only when enabled and complete.
  - `taxNumber` accepts a 10-digit VKN only. A TCKN is rejected because the global is public (KVKK).
## Payment links (Z7, ADR-0024)
- **`payment-links`** is a manual "Linkle Ödeme" register. The link is created in the PayTR / Paynkolay panel, and only its URL and status are recorded here. There is **no card data and no provider API**.
- Access: owner and sales read, create and update. **Nobody deletes**: a mistake is set to `cancelled`. Create, update, read and list are audit-logged.
- Rules (`@zarf/schemas` `payment-link.ts`):
  - the provider URL must be https on the provider's exact host list (`TODO(abi Z-S4)` confirm);
  - status: draft → sent → paid | cancelled | expired; only the owner sets paid or cancels a sent link;
  - provider, URL, amount and currency are frozen after draft;
  - card numbers are rejected in free text.
- The lead relation is `maxDepth 0` with ON DELETE SET NULL, so the KVKK lead purge keeps payment records. Paid records are kept 5 years (VUK). Rolling back the migration is refused while paid records exist.
- Checklist for the provider application: [`docs/devops/sanal-pos-basvuru.md`](../../docs/devops/sanal-pos-basvuru.md).

- Rolling back the Z2 migration is refused while a lawyer-approved legal page exists. Back up `legal_pages*` first.

## Security notes
- Leads can be created only through `/api/lead-intake`. It checks the Origin allow-list, applies a rate limit, validates with the shared schemas and is idempotent on `clientFormId`.
- PII columns are encrypted at rest, and phone/e-mail get blind indexes for duplicate search. **Back up `LEAD_ENCRYPTION_KEY` separately**: losing it means losing the contact data.
- Every single-lead read is audited. Audit logs cannot be edited or deleted through the app.
- Customer files live in a private bucket and are never public.

## Tests
`pnpm --filter @zarf/cms test` covers crypto, rate limiting, HTTP helpers, the ClamAV protocol (against a fake clamd), access rules, lead intake, uploads and scan.
End-to-end: `node scripts/smoke-api.mjs` against the running stack.
