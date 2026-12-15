# ADR-0004 — File storage architecture

- Status: accepted (2026-11-27)

## Context
Leads include photos, videos, sound recordings of the noise, PDFs and DWG drawings. Volume is low now (50–100 forms/month) but will grow; files are the largest data by far. Scalability and safety of uploads are key requirements.

## Decision
1. **Policy as code** (`@revion/storage/policy.ts`): per-door allowed kinds and limits (originally 10 files, 50 MB/file, 150 MB/draft in the browser; since ADR-0018: 10 files, 200 MB/file, video ≤ 2 min, audio ≤ 60 s). The same policy is enforced by the API when issuing upload URLs.
2. **Defence in depth on type**: extension ⇄ declared MIME ⇄ magic bytes must agree. SVG, HTML, Office and archives are never accepted.
3. **Never trust names**: object keys are `quarantine/yyyy/mm/<uuid>.<ext>`; original names are sanitised and kept only as metadata.
4. **Ports & adapters**: `StorageProvider` port; adapters: IndexedDB (phase 1 drafts), in-memory (tests), S3-compatible MinIO via `PresignedUploadClient` (phase 2).
5. **Direct-to-storage uploads** (phase 2): presigned POST (≤ 5 min, size range, server-chosen key) so the app server never proxies bytes → uploads scale with the object store, not the API.
6. **Quarantine → scan → clean**: worker re-checks magic bytes, runs ClamAV without network, strips EXIF/GPS by re-encoding images, then moves to a private `clean` bucket. Quarantine expires after 24 h.
7. Two buckets: `revion-public` (site media, CDN-cacheable) and `revion-private` (customer files, signed links only, `Content-Disposition: attachment`).
8. MinIO runs in Türkiye (ADR-0003); because only the S3 API is used, moving to any S3-compatible Turkish provider is a configuration change.

## Consequences
+ Horizontal scalability, provider independence, safe handling of hostile files.
− Video size above 50 MB needs the phase-2 multipart path (browser drafts stay at 50 MB/file).
