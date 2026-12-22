# ZARF Akustik

Website for **ZARF Akustik** (formerly Revion): *Mekanik ve Yapı Akustiği | Ses ve Titreşim İzolasyonu Projelendirme ve Uygulama*, Karacabey/Bursa. Brand and content rules: [`docs/brand/zarf-akustik.md`](docs/brand/zarf-akustik.md); rename decision: [ADR-0019](docs/adr/0019-zarf-akustik-rebrand.md).

> **Phase 1 (live preview):** a static UI on GitHub Pages at `https://iskburcin.github.io/zarf-akustik/`.
> Forms work end-to-end in the browser: validation, drafts, files and a summary to send on WhatsApp. Nothing is sent to a server yet. The admin panel, database and real uploads arrive in phase 2.

## Features (phase 1)
- **The lobby (brief v3).** One home screen with a signature sound-path diagram, five doors (Ev & Konut, Mekanik & Endüstriyel, İnşaat Aşaması & Projeler, Stüdyo & Sinema, Ticari & Büyük Mekânlar), a three-question solution finder, how we work, service areas and FAQ. Each door has its own tone and content (ADR-0013, ADR-0016).
- **Guided stepper forms.** One per door, driven by data. They include inline guides (airborne vs impact noise, wall type, dB measurement), "Emin değilim" options and links to related blog posts.
- **Offline-first.** Drafts and attached files survive a refresh or a lost connection (IndexedDB). A service worker precaches the whole site, and the site is an installable PWA.
- **File infrastructure.** Per-door upload policies. A file is accepted only if its extension, MIME type and magic bytes all agree. Object keys are random UUIDs, never the user's file name. Phase 2 adds presigned uploads to MinIO in Türkiye, with a quarantine → scan → clean pipeline.
- **TR/EN, dark/light theme.** English is built but hidden from the language switcher until it matches Turkish (`NEXT_PUBLIC_SHOW_EN=true` shows it). Accessibility checks with axe; the target is WCAG 2.2 AA.
- **Social & maps.** Social profile links, share buttons (no SDKs), a WhatsApp button and Google Maps that loads only on click (KVKK).
- **Security & KVKK.** A hashed CSP on every page. Personal data is never logged and is never persisted on the shared github.io origin. A "Verilerimi sil" (delete my data) control.

## Repository
```
apps/web            Next.js 16 static site
apps/cms            Payload CMS admin panel + public API (Postgres, MinIO, ClamAV)
infra/              Docker Compose local stack
packages/schemas    Zod schemas: content types, form definitions, lead validation
packages/storage    Upload policies, magic-byte validation, storage ports & adapters
packages/logger     Structured, PII-redacting logger
packages/config     Shared TypeScript presets
docs/               Architecture, ADRs, security, devops, testing, open questions
.claude/agents/     AI sub-agent roles (security, devops, backend, frontend, tester, dba, ux-content)
```

## Getting started
```bash
pnpm install
pnpm dev                 # Docker infra + web http://localhost:3500/tr/ + admin http://localhost:3501/admin
pnpm seed                # load content into the CMS (first run)
pnpm test                # unit + component tests (all packages)
pnpm lint && pnpm typecheck
```
Production-like preview (same base path as GitHub Pages):
```bash
NEXT_PUBLIC_BASE_PATH=/zarf-akustik pnpm build:web
NEXT_PUBLIC_BASE_PATH=/zarf-akustik node apps/web/scripts/serve-out.mjs   # http://localhost:4173/zarf-akustik/
pnpm --filter @zarf/web test:e2e                                    # Playwright + axe
```

## Documentation
- [Launch runbook (Turkish)](docs/devops/yayin-rehberi.md) · [Local development](docs/devops/local-development.md) · [Phase 1 plan](docs/architecture/phase-1-plan.md) · [Architecture overview](docs/architecture/overview.md) · [Data model](docs/architecture/data-model.md)
- [Threat model](docs/security/threat-model-phase-1.md) · [Infrastructure](docs/devops/infrastructure.md) · [Testing](docs/testing.md)
- [ADRs](docs/adr/) · [Docs overview](docs/README.md) (version history, user guide and developer docs are kept privately in `docs/private/`)
