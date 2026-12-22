# Data Model

Status: **design draft** (2026-11-27, DBA design round, no code yet) · Owner: dba agent.
Source of truth for shapes: `packages/schemas` (Zod). This page describes how those shapes are **persisted**.
Open business inputs are marked `TODO(client)` / `TODO(client/lawyer)` and map to the client questionnaire (kept privately in `docs/private/questions/`).

---

## 1. Phase 1 — client-side IndexedDB

Database **`zarf`**, version **1** (until ADR-0019 it was named `revion`; that database is deleted on first load by `legacy-cleanup.ts`). Accessed only through `packages/storage` (`IndexedDbStorageProvider`) and the
draft/outbox repositories; no component touches IndexedDB directly. All data stays on the visitor's device.

### 1.1 Object stores

| Store | keyPath | Indexes | Value |
|---|---|---|---|
| `drafts` | `formId` | `expiresAt` | `{ formId, door, stepIndex, answers, schemaVersion, updatedAt, expiresAt }` |
| `draftFiles` | `id` | `formId` (non-unique), `addedAt` | `{ id, formId, fieldName, name, type, size, blob, addedAt }` |
| `outbox` | `id` | `createdAt` | `{ id, reference, payload, files, createdAt, attempts }` |

Field notes:
- `formId` — random UUID v4 per form session (also the logger correlation id). One active draft per door: the repository
  looks up by `door` (cursor over the small store; no index needed at this size).
- `door` — enum from `packages/schemas` (`homeowner` / `contractor` / `studio-industrial`; final set `TODO(client)` Q1).
- `answers` — object validated by the door's Zod schema **partial** variant; never trusted on reload (re-validate, drop unknown keys).
- `schemaVersion` — integer version of the *form definition* for that door (not the DB version). On load, if it differs from
  the current definition, run the registered `migrateAnswers(from, to)`; if no migrator exists, keep valid keys and reset `stepIndex` to 0.
- `updatedAt`, `expiresAt`, `addedAt`, `createdAt` — epoch ms (numbers index and compare cheaply).
- `draftFiles.id` — UUID v4. `name` is display-only (user file name, never used as a key). `type` is the **sniffed** MIME
  (magic bytes via `UploadPolicy`), not the browser-reported one.
- `outbox.reference` — human-readable reference shown to the user, e.g. `ZA-2611-7K3Q` (no PII, no sequential ids).
- `outbox.payload` — the full validated lead (`LeadSubmission` schema). `outbox.files` — array of
  `{ draftFileId, fieldName, name, type, size }` (metadata only; blobs stay in `draftFiles`).
- `outbox.attempts` — phase 2 retry counter (exponential backoff, give up + surface to user after 10).

### 1.2 Limits (enforced in `UploadPolicy` + repository, defaults `TODO(client)` Q44/Q45)

| Limit | Default | Behaviour when exceeded |
|---|---|---|
| Files per draft | 10 | Reject add, translated message |
| Bytes per file kept in IndexedDB | 200 MB (ADR-0018) | File accepted for the session but **not persisted**; user told to re-select after refresh |
| Total blob bytes per draft | 2 GB (10 × 200 MB, ADR-0018) | Same as above for the overflowing file |
| Total blob bytes for whole DB | 300 MB | Refuse new blobs; offer "clear old drafts" |
| `answers` serialized size | 64 KB | Reject write, log `warn` (no PII) |
| Draft write debounce | 500 ms | — |

Before persisting a blob, check `navigator.storage.estimate()`; keep 20 % headroom. Call `navigator.storage.persist()`
once a file is added (best effort). `QuotaExceededError` is caught, logged, and degrades to "in-memory only" — the form
must never break because storage failed. (Phase-2 server limits may be higher, e.g. 200 MB/file for video; they are
enforced separately and do not need to fit in IndexedDB.)

### 1.3 Expiry and purge

- `expiresAt = updatedAt + 30 days`; every write slides it.
- **Purge sweep** runs on app start and on `visibilitychange → visible` (max once per hour): delete `drafts` with
  `expiresAt < now` via the `expiresAt` index, then delete `draftFiles` whose `formId` has no draft **and** is not
  referenced by any `outbox.files[].draftFileId` (orphan sweep). One readwrite transaction per draft.
- **Submit** (ADR-0028): the `drafts` row and the draft files are deleted; the submitted lead is **not** stored in the browser. The `outbox` description above is kept for old rows only.
- **Outbox retention**: none. Rows left by older versions are deleted on the next page load, together with due drafts (`sweepLocalData()`, run from `ServiceWorkerManager` on every page).
- **"Clear my data"** (KVKK, on form + privacy page): deletes all three stores in one transaction, no confirmation-free path.
- Data at rest is **not encrypted** on device (key would live beside it); the privacy page states this and the 30-day expiry.

### 1.4 Upgrade-path rules

1. Any change to stores, keyPaths or indexes bumps the DB version by exactly 1. Never edit a released version's step.
2. `onupgradeneeded` runs an ordered list `migrations[oldVersion+1 .. newVersion]`; each step is idempotent, lives in
   `packages/storage/src/indexeddb/migrations/NNN-*.ts`, and has a unit test using `fake-indexeddb` starting from the previous version's fixture.
3. Additive only where possible (new store/index). Destructive changes (drop/rename) copy data within the upgrade transaction;
   if copying is impossible, drop the store and record it in the private changelog (drafts are disposable; outbox is not — outbox data must always be migrated).
4. Handle `onblocked` / `onversionchange`: close the connection and ask the user to reload (other tab open).
5. On open failure (private mode, corrupted DB): fall back to `InMemoryStorageProvider`, log `error`, continue.
6. Shape changes inside a value (e.g. `answers`) do **not** bump the DB version; they use `schemaVersion` migrators.

---

## 2. Phase 2 — PostgreSQL 16 logical model

Conventions: `id uuid` PK (`gen_random_uuid()`), `created_at` / `updated_at timestamptz not null default now()`,
snake_case, FKs `ON DELETE RESTRICT` unless stated, soft-delete only where the business needs it (`deleted_at`).
Hosted in Turkey (ADR-0003). **ENC** = field-level encrypted (AES-256-GCM, envelope key from KMS/Vault, ciphertext `bytea`,
key id stored alongside); encrypted columns cannot be searched, so a keyed **HMAC blind index** (`*_hmac bytea`) is added where lookup is needed.
Payload CMS owns content tables; the schema below is the target shape we review its generated migrations against.

### 2.1 Leads

| Table | Key columns | FKs / constraints | Indexes |
|---|---|---|---|
| `leads` | `id`, `reference text unique`, `door text`, `status text`, `full_name` **ENC**, `phone` **ENC**, `phone_hmac`, `email` **ENC**, `email_hmac`, `address` **ENC**, `province_code`, `district_code`, `company_name`, `tax_no` **ENC**, `preferred_call_time`, `locale`, `consent_kvkk_at`, `consent_kvkk_text_version`, `consent_marketing_at` (null = no), `assigned_to`, `source` (utm), `client_form_id uuid unique` (idempotency key = `formId`), `closed_at`, `purge_after date` | `assigned_to → users.id ON DELETE SET NULL`; `status` CHECK in status enum | `(status, created_at desc)` list view; `(assigned_to, status)` "my leads"; `phone_hmac`, `email_hmac` duplicate detection; `purge_after` retention job |
| `lead_answers` | `lead_id` PK, `form_definition_id`, `schema_version int`, `answers jsonb` | `lead_id → leads.id ON DELETE CASCADE`; `form_definition_id → form_definitions.id` | GIN `jsonb_path_ops` on `answers` only if admin filtering needs it (YAGNI until then) |
| `lead_files` | `id`, `lead_id`, `field_name`, `bucket`, `object_key unique`, `original_name` (display), `mime` (sniffed), `size_bytes bigint`, `sha256 bytea`, `scan_status` (`pending/clean/infected/error`), `scanned_at`, `deleted_at` | `lead_id → leads.id ON DELETE CASCADE` (job also deletes the object) | `(lead_id)`; partial `(created_at) WHERE scan_status='pending'` for the scan worker; `(sha256)` dedupe |
| `lead_status_history` | `id`, `lead_id`, `from_status`, `to_status`, `changed_by`, `note`, `created_at` | `lead_id → leads ON DELETE CASCADE`; `changed_by → users ON DELETE SET NULL` | `(lead_id, created_at)` |

**Why JSONB for `lead_answers`:** each door has a different, admin-editable step set (Q39, Q55); normalising every question
into columns would force a migration per form change. JSONB is stored next to the `form_definition_id` + `schema_version`
that produced it, so answers stay interpretable. Anything we filter/sort/report on (door, status, province, contact,
consents) is a **real column** on `leads`, never read from JSONB. Contact PII is never duplicated into `answers`.

Status enum (draft, `TODO(client)` Q49): `new → contacted → survey_scheduled → quoted → won | lost`, plus `spam`.

### 2.2 Users, roles, audit

| Table | Key columns | Notes |
|---|---|---|
| `users` | `id`, `email citext unique`, `display_name`, `password_hash` (argon2id) / SSO subject, `mfa_enabled`, `is_active`, `last_login_at` | staff only; no customer accounts in phase 2 |
| `roles` | `id`, `key text unique` (`owner`, `sales`, `field_team`, `editor`) | roles `TODO(client)` Q47/Q48 |
| `user_roles` | PK `(user_id, role_id)` | FKs cascade on user delete |
| `audit_log` | `id bigint identity`, `occurred_at`, `actor_user_id`, `action` (`lead.read`, `lead.update`, `lead.export`, `file.download`, `user.role_change`…), `entity_type`, `entity_id uuid`, `ip inet`, `user_agent`, `diff jsonb` (field names + non-PII values; PII fields shown as `"[changed]"`), `correlation_id` | append-only: app role has `INSERT, SELECT` only, no `UPDATE/DELETE`; monthly range partitions on `occurred_at`; indexes `(entity_type, entity_id, occurred_at)`, `(actor_user_id, occurred_at)` |

### 2.3 Content (Payload CMS collections)

| Table | Key columns | Indexes / notes |
|---|---|---|
| `doors` | `key` enum `mechanical/building/commercial` (unique, ADR-0021), `slug unique`, localized `scope[]`, `sort_order`, `hero_media_id`, `is_published`; brief v3 template fields (ADR-0017): `cause` (text, term refs, `diagram` enum, numbered `parts`), `approach`, `variants` (per known building type: `cause?`, `approach?`), `solutions[].detail/terms`, `note`, `promise.will/wont`, `faqs[].knowledge_slug`, `show_packages`, `building_matrix` | FK `hero_media_id → media`; validated by `doorSchema` |
| `service_categories` | `id`, `door_id`, `parent_id` (self), `slug`, `sort_order` | unique `(door_id, slug)`; `(parent_id)` |
| `packages` | `id`, `door_id`, `slug`, `price_display_mode` (`hidden/from/exact`), `price_from numeric(12,2)`, `duration_days`, `warranty_months`, `is_published` | unique `(door_id, slug)`; pricing `TODO(client)` Q19–21 |
| `blog_posts` | `id`, `slug`, `door_id` (nullable = all), `author_display`, `status` (`draft/review/published`), `published_at`, `cover_media_id` | unique `(slug)`; `(status, published_at desc)` |
| `media` | `id`, `bucket`, `object_key unique`, `mime`, `size_bytes`, `width`, `height`, `sha256` | public bucket, separate from lead buckets |
| `form_definitions` | `id`, `door_id`, `version int`, `definition jsonb` (steps/fields/options validated by Zod), `is_active`, `published_at` | unique `(door_id, version)`; partial unique `(door_id) WHERE is_active`; rows are **immutable** once a lead references them |
| `building_types` *(planned, Admin module)* | `id` (enum `concrete…prefab-panel`, unique), `slug unique`, `sort_order`, `icon`, `diagram_media_id`, `is_published`; localized `title`, `examples`, `problem`, `measurement_note`, `summary_problem`, `summary_approach`, `seo_title`, `seo_description`; arrays `solution_direction[]`, `watch_outs[]` (localized text); `related_doors` (door enum, hasMany) | shape = `buildingTypePageSchema` (ADR-0014); `id` never renamed (shared vocabulary, ADR-0013) |
| `legal_pages` *(Z2, ADR-0021)* | `id`, `slug` (enum of the 9 site-map slugs, unique), `kind` (`corporate/legal`), `order`, `version` text (`0.1`, `1.0`), `effective_date`, `review_status` (`draft/lawyer-approved`); localized `title`, `body` (Markdown) | public read only when `lawyer-approved`; versions kept without limit (contract evidence); any non-owner edit of an approved page returns it to `draft`; Z2 `down` refuses to drop approved pages; shape = `legalPageSchema` |
| `cases` *(Z2, ADR-0021)* | `id`, `slug unique`, `kind` (`illustrative/real`), `door` (door enum), `permission_confirmed`, `image_id`, `order`, `is_published`; localized `title`, `problem`, `application`, `result` | a `real` case needs `permission_confirmed`; shape = `caseScenarioSchema` |
| `site_settings` (global) | company: `legal_name`, `tax_office`, `tax_number` (10-digit VKN only, optional; TCKN rejected — KVKK), `domain`; localized `activity`, `activity_short`, slogan; `slogan_placements` (enum, hasMany); content flags `flags_payment_badges`, `flags_installments`, `flags_accredited_partner_*` (localized `scope`) | mirrors `siteConfigSchema` + `contentFlagsSchema`; all flags default off |
| `*_versions` | Payload version tables | history if Q57 = yes |

**Translations strategy:** translatable fields live in per-collection `*_locales` tables (`<parent>_id`, `locale`,
`title`, `body`, `seo_title`, `seo_description`, …; PK `(parent_id, locale)`) — Payload's localization model. `tr` is required,
`en` optional with fallback to `tr` (Q17). UI strings stay in `apps/web/messages/{tr,en}.json` (git), not in the DB.
Adding a locale = new rows, no schema change. RTL (Q15) is a presentation concern only.

---

## 3. KVKK retention

The client confirmed 6 months / 2 years (v1 Q46, 2026-12-11). **TODO(lawyer)**: confirm with the KVKK text (Q64–66). Purge = hard delete in
DB **and** object storage; backups age out per §4 (documented in the privacy notice).

| Data | Retention (default) | Purge mechanism |
|---|---|---|
| Browser draft + draft files (IndexedDB) | 30 days after last edit | client purge sweep; "clear my data" |
| `outbox` rows written before ADR-0028 (device only) | 0 — deleted on the next page load | `sweepLocalData()`; nothing writes this store any more |
| Lead with a payment link in `sent` / `paid` | not purged (contract record) | skipped by the job (`leadIdsWithPayments`, ADR-0028) |
| Lead, status `lost` / `spam` / never contacted | 6 months after `closed_at` (spam: 30 days) | nightly job: `DELETE FROM leads WHERE purge_after < now()` (cascades answers, files, history) |
| Lead, status `won` | 2 years after `closed_at`; longer only if invoicing law requires (then move to accounting system) | same job; `purge_after` set on status change |
| Lead files (objects) | same as parent lead; `infected` files deleted immediately | job deletes object first, then row; bucket lifecycle rule as safety net (max age 2y + 30d) |
| Unscanned / orphan uploads (presigned but no lead) | 24 hours | bucket lifecycle rule on `incoming/` prefix |
| Marketing consent | until withdrawn; withdrawal logged | admin action / unsubscribe link; İYS sync if Q65 = yes |
| Audit log | 2 years — TODO(client/lawyer) | drop monthly partitions older than retention |
| Application logs (no PII by design) | 90 days | log store retention setting |
| Staff user accounts | deactivated on leave; deleted 1 year later (audit keeps `actor_user_id`, name resolved as "former user") | manual + yearly review |
| Payment-link record (Z7, ADR-0024), `paid` | 5 years from the end of the year of payment (VUK md. 253); 10 years if the business counts as a merchant (TTK md. 82) — TODO(lawyer): confirm which applies before the purge job is written | no app delete; future yearly job. The lead FK is SET NULL, so the lead purge never removes it; `description` / `notes` must hold no PII |
| Payment-link record, `draft` / `cancelled` / `expired` | 1 year after last change (proposal) | future yearly job (not built yet) |
| Data-subject erasure request | within 30 days of request | admin "erase lead" action (hard delete + audit entry without PII) |

Purge jobs log counts only, write one `audit_log` row per run, and are covered by integration tests.

---

## 4. Backup and restore (summary; details in `docs/devops/backup.md`)

- **Daily** encrypted full backup (`pg_basebackup` / pgBackRest, AES-256) + continuous **WAL archiving** → PITR window 7 days.
- Retention: 7 daily + 4 weekly backups (≈ 35 days max), so purged personal data disappears from backups within 35 days.
- Copied to a **second location in Turkey** (different provider or region); backup keys stored separately from data keys.
- Lead/media object buckets: versioning on with 30-day noncurrent expiry + daily replication to the second location.
- Field-level encryption keys (KMS) are backed up independently; a DB restore without keys is useless — tested together.
- **Monthly restore drill** to a scratch instance: restore latest + PITR to a random timestamp, run row-count/checksum and
  smoke queries, record duration (RTO target 4 h, RPO target 15 min — TODO(client) budget Q82) in `docs/devops/backup.md`.
- After restore, re-run the retention purge job before reopening the system (restored data may include already-purged rows).
