# ADR-0002 — Phase 1 as a static export on GitHub Pages

- Status: accepted (2026-11-27)

## Context
No domain or server yet. The owner wants the UI live on `iskburcin.github.io/revion` (public repo, also a portfolio piece) and later a custom domain.

## Decision
- `output: 'export'`, `trailingSlash: true`, `images.unoptimized`.
- Base path from `NEXT_PUBLIC_BASE_PATH` (`/revion` on github.io, empty on a custom domain) — one variable to change.
- Locale always in the URL (`/tr/…`, `/en/…`); `/` is a meta-refresh to `/tr/` (no middleware on static hosts).
- `scripts/postbuild.mjs`: `.nojekyll`, per-page CSP `<meta>` with SHA-256 hashes of inline scripts, flattened RSC segment files, service-worker precache manifest.
- Content is typed data validated at build time; an invalid content file fails the build.

## Consequences
+ Free hosting, CDN, HTTPS; a deploy is just `git push`.
− No HTTP headers (HSTS, `frame-ancestors`, `nosniff`) until phase 2 / Cloudflare; meta CSP covers script/style/frame/connect sources.
− Forms cannot submit to a server: phase 1 queues leads locally and says so clearly in the UI (see threat model R7).
− `*.github.io` is a shared origin: personal-data fields are not persisted in the browser there (ADR-0005).
