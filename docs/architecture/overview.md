# Architecture overview

```
                    ┌────────────────────────── apps/web (Next.js static export) ───────────────────────────┐
 Visitor ──HTTPS──▶ │ app/[locale]/…  pages (server components, prerendered)                                 │
 (GitHub Pages)     │   ├─ ContentRepository ──▶ StaticContentRepository ──▶ src/content/* (typed data)      │
                    │   │                         (phase 2: PayloadContentRepository → CMS API)              │
                    │   └─ client components                                                                 │
                    │        LeadStepper ─▶ useLeadForm ─┬─▶ DraftStore      (IndexedDB | memory)            │
                    │                                    ├─▶ StorageProvider (IndexedDB | memory | S3 presign)│
                    │                                    └─▶ LeadService     (Outbox | HTTP in phase 2)      │
                    │   services.ts = client composition root (the only place choosing adapters)             │
                    │   public/sw.js = service worker (precache + offline fallback)                           │
                    └────────────────────────────────────────────────────────────────────────────────────────┘
                           ▲ imports                     ▲                       ▲
              @revion/schemas (Zod)          @revion/storage            @revion/logger
              content + form + lead          policies, magic bytes,     structured logs,
              validation (shared w/ API)     ports, presigned client    PII redaction
```

## Principles applied
- **SRP:** each module has one reason to change. Examples: `validate.ts` (file checks), `draft-store.ts` (draft persistence), `lead-service.ts` (submission), `field-shell.tsx` (field chrome).
- **OCP:** new file kinds, icons, doors, form fields or blog posts are added as registry/data entries, not code branches.
- **LSP/ISP:** small ports (`DraftStore`, `StorageProvider`, `LeadService`, `ContentRepository`, `LogTransport`), each with interchangeable adapters, all exercised in tests.
- **DIP:** UI and hooks depend on ports. Concrete adapters are chosen in `lib/services.ts` (client) and `getContent()` (content).
- **DRY:** the form definition is the single source for the UI and for validation, on the browser now and on the API later. The CSP, the precache list and `accept` attributes are derived, never hand-written.

## Phase 2 additions
`apps/cms` (Payload CMS + admin panel), `apps/worker` (scan/thumbnail/notification jobs) and `infra/` (docker-compose: postgres, minio, clamav, redis, payload, worker). Each lands as a new adapter behind the existing ports.
