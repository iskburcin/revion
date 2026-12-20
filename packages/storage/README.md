# @zarf/storage

File infrastructure for ZARF Akustik: **what** may be uploaded, **how** it is validated, and **where** it goes, behind provider-agnostic ports so the backend can move (IndexedDB → MinIO/S3 in Turkey) without touching callers.

## Building blocks
| Module | Responsibility |
|---|---|
| `file-kinds.ts` | Registry of accepted kinds (JPEG, PNG, WebP, HEIC, PDF, MP4, MOV, M4A, MP3, WAV, DWG): MIME types, extensions, magic-byte matcher, previewability. SVG/HTML/Office/archives are rejected by design. |
| `policy.ts` | `UploadPolicy` per door (count, per-file and total limits, allowed kinds, `maxDurationSeconds` for video/audio), `acceptAttribute()` for `<input type=file>`. Client default S30 (ADR-0018): 10 files, 200 MB each, video ≤ 2 min, audio ≤ 60 s |
| `validate.ts` | `validateFiles()` — limits first, then extension ⇄ magic bytes ⇄ declared MIME must agree, then recording length through the optional `probeDuration` port (`too_long`; unreadable durations pass). Typed rejection codes (translated in the UI). Logs without file names. |
| `object-key.ts` | `createObjectKey()` → `quarantine/2026/11/<uuid>.jpg` (never the user's file name); `sanitizeFileName()` for display |
| `provider.ts` | `StorageProvider` port + `StorageError` |
| `adapters/memory.ts` | In-memory provider (tests, IndexedDB fallback) |
| `adapters/presigned-upload.ts` | Phase-2 browser client: presign → direct POST to object storage → complete |

The IndexedDB adapter lives in `apps/web/src/lib/offline` because it shares the browser database with drafts and the outbox (one versioned schema, see `docs/architecture/data-model.md`).

## Phase-2 pipeline (designed, not yet deployed)
```
browser ──presign──▶ API (TR) ──policy ok──▶ presigned POST (≤5 min, size range, quarantine/ key)
browser ──file────▶ MinIO quarantine bucket (private)
worker  ──▶ magic bytes + ClamAV (no network) + EXIF/GPS strip/re-encode ──▶ clean bucket (private)
admin   ──▶ short-lived signed download link (Content-Disposition: attachment)
```
Quarantine objects expire after 24 h (bucket lifecycle). Retention: see the KVKK table in `docs/architecture/data-model.md`.

## Tests
`pnpm --filter @zarf/storage test` — signatures for every kind, disguised files, limits, keys, providers, presigned flow with mocked fetch.
