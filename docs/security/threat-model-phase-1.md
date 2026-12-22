# Threat Model — Phase 1 (static site) and Phase 2 Upload Pipeline

Status: design review, before implementation · Author: Security Engineer agent · 2026-11-27
Inputs: `CLAUDE.md`, `docs/architecture/phase-1-plan.md`, `.claude/agents/security.md`. ADR-0003 (KVKK residency) is referenced but not written yet.

## 1. Scope and assets

| Asset | Where it lives (phase 1) | Where it lives (phase 2) |
|---|---|---|
| Lead form answers (name, phone, e-mail, address, project details) | Visitor's browser only: IndexedDB draft (deleted on submit, ADR-0028) | API + PostgreSQL in Turkey |
| Selected files (photos, plans, PDFs), possibly with EXIF/GPS | IndexedDB Blobs | MinIO in Turkey: quarantine → clean |
| Site integrity (JS bundle, SW, precache manifest) | GitHub Pages (GitHub/Fastly, outside Turkey) | Same, or Turkish host |
| Build/deploy pipeline | GitHub Actions | GitHub Actions + server deploy |
| Visitor privacy (IP, referrer) vs. third parties | Google Maps, social sites | + Turnstile, API |

Trust boundaries: browser ↔ GitHub Pages; page ↔ third-party iframes/links; page ↔ service worker/IndexedDB (same origin = same trust); phase 2: browser ↔ API ↔ MinIO ↔ scan worker ↔ admin.

## 2. Threats (STRIDE, condensed)

| # | Threat | STRIDE | Phase | Impact |
|---|---|---|---|---|
| T1 | **Shared origin**: a project site at `iskburcin.github.io/zarf-akustik` shares its origin with every other `iskburcin.github.io/*` repo. Any page there can read the IndexedDB drafts, the Cache Storage and the SW registrations. | I, T | 1 | High |
| T2 | XSS (blog content, JSON-LD injection, file names shown in the UI, a compromised dependency) leads to reading every draft and Blob in IndexedDB. | I, E | 1 | High |
| T3 | Drafts stay on shared or lost devices; tampered drafts get loaded back as trusted state. | I, T | 1 | Medium |
| T4 | **Demo submit on a public site**: visitors think they sent a request, but nothing is transmitted unless they press WhatsApp or call (stated on the result screen and in the privacy texts). That means a lost lead plus misleading processing. | R, business | 1 | High |
| T5 | Malicious files (polyglots, SVG with script, macro docs, zip bombs, oversized files) and spoofed `file.type`/extension values. | T, D | 1–2 | Medium (phase 1) / High (phase 2) |
| T6 | The service worker caches personal data or stale/poisoned assets; a buggy SW breaks the site permanently. | I, D | 1 | Medium |
| T7 | Third-party leakage: Maps, social SDKs, Google Fonts and CDNs send IPs/referrers abroad without consent (KVKK). | I | 1 | Medium |
| T8 | Supply chain: npm packages, unpinned Actions, Pages deploy token. | T, E | 1 | High |
| T9 | Clickjacking/framing. `frame-ancestors` and `X-Frame-Options` cannot be set on Pages. | T | 1 | Low (no state-changing actions in phase 1) |
| T10 | PII in logs (browser console now, server later). | I | 1–2 | Medium |
| T11 | Presigned URL abuse: oversized/unlimited uploads, key overwrite, uploads with no lead attached, storage used as free hosting. | T, D | 2 | High |
| T12 | Malware reaches the admin's PC through the "clean" bucket; scanner bypass or fail-open; image parser exploits. | E | 2 | High |
| T13 | Bucket misconfiguration (public read, broad CORS) exposes customer files. | I | 2 | High |
| T14 | Spam/bot floods of the form/API; personal data sent abroad by Turnstile/error trackers. | D, I | 2 | Medium |

## 3. What a `<meta>` CSP can and cannot do on GitHub Pages

GitHub Pages cannot set response headers. Only the following works through markup:

- **Works in `<meta http-equiv="Content-Security-Policy">`**: `default-src`, `script-src` (with hashes), `style-src`, `img-src`, `font-src`, `connect-src`, `frame-src`, `worker-src`, `manifest-src`, `object-src`, `base-uri`, `form-action`, `upgrade-insecure-requests`. The tag must be the **first element in `<head>`**, before any script.
- **Ignored in meta**: `frame-ancestors`, `report-uri`/`report-to`, `sandbox`. So there is no clickjacking protection and no violation reporting.
- **Referrer policy**: `<meta name="referrer" content="strict-origin-when-cross-origin">` works, and per-element `referrerpolicy` covers the rest.
- **Not possible until phase 2 (real headers)**: `Strict-Transport-Security` (Pages "Enforce HTTPS" only redirects), `X-Content-Type-Options: nosniff`, `Permissions-Policy`, `X-Frame-Options`/`frame-ancestors`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, CSP reporting, and `Cache-Control` for `sw.js`. Pages serves it with `max-age=600`, which is acceptable.
- Next.js static export emits inline bootstrap scripts (`self.__next_f.push(...)`), and next-themes injects an inline script. Rather than using `'unsafe-inline'`, a **post-build step hashes every inline script per HTML file** and writes the meta CSP into that file.

Target phase-1 policy (adapt per page; GitHub-hosted, so `'self'` = Pages origin):
```
default-src 'self'; script-src 'self' 'sha256-…'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self';
manifest-src 'self'; frame-src https://www.google.com; object-src 'none';
base-uri 'self'; form-action 'none'; upgrade-insecure-requests
```
(`style-src 'unsafe-inline'` is tolerated in phase 1 because Tailwind/Next inject inline styles. Remove it in phase 2 if feasible.)

## 4. Phase-2 upload pipeline (design)

1. The client asks the API (Turkey) for an upload slot: lead-session id, declared type and size. The API checks the Zod schema, Turnstile, the per-IP/per-lead rate limit and the `UploadPolicy`.
2. The API returns a **presigned POST policy** (not a bare PUT) with `content-length-range`, an exact `Content-Type`, a server-generated key `quarantine/<uuidv4>`, and a ≤ 5 min expiry. Only one object per slot.
3. The browser uploads directly to MinIO (TLS, CORS allow-list = site origin, methods POST only). The quarantine bucket is write-only for presigned uploads, with no listing and no public read.
4. The client calls `complete`. The server HEADs the object, re-checks size and **re-sniffs the magic bytes** from the first bytes of the object, then enqueues a scan job.
5. The worker runs in a container with no outbound network, CPU/memory/time limits and a non-root user. ClamAV (`clamd` with `freshclam`, archive/recursion/size limits) scans the object. A scan error or timeout counts as **infected: fail closed**.
6. Clean files are re-encoded (images, which strips EXIF/GPS) and copied to a **private clean bucket** under a new random key. Infected files go to a `rejected/` prefix (or are deleted), and the admin is alerted without the file attached.
7. Lifecycle rules: quarantine objects older than 24 h are deleted, as are orphan slots without `complete`. Clean files follow the KVKK retention period.
8. Admin access uses short-lived presigned GET URLs with `Content-Disposition: attachment`, `nosniff`, and a download origin separate from the main site. Access is audit-logged.

## 5. Requirements for implementation

**Origin, hosting and build**
1. [phase1] Deploy on a **custom domain** (e.g. `zarfakustik.com`) before the forms store anything, to escape the shared `*.github.io` origin (T1). Until then, keep IndexedDB persistence behind a feature flag that is off on `github.io`.
2. [phase1] Make the meta CSP from §3 the first `<head>` child, generated by a post-build script that hashes inline scripts. CI fails if any HTML file has no CSP or contains `'unsafe-inline'`/`'unsafe-eval'` in `script-src`.
3. [phase1] Add `<meta name="referrer" content="strict-origin-when-cross-origin">`. Self-host all fonts with `next/font/local` or build-time `next/font/google`. Make no runtime requests to Google Fonts or any CDN.
4. [phase1] Supply chain: pin Actions by commit SHA, use `pnpm install --frozen-lockfile`, run `pnpm audit --prod` (high+ fails CI), enable Dependabot, protect the main branch, give the Pages deploy job only `pages: write` and `id-token: write`, and set up a `github-pages` environment. Phase 1 needs no secrets.
5. [phase1] Keep real customer data out of the public repo, including fixtures and screenshots. Test data must be obviously fake.
6. [phase2] Serve the site (or a reverse proxy in front of it) with real headers: full CSP (+ `frame-ancestors 'none'`, `report-to`), HSTS (`max-age=31536000; includeSubDomains`), `X-Content-Type-Options: nosniff`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`, `COOP: same-origin`, `Referrer-Policy`.

**Forms, drafts and IndexedDB**
7. [phase1] Before go-live, decide on the **demo-submit** behaviour (T4). On a public deployment, the final step must not claim the request was sent. It must show phone/WhatsApp/e-mail alternatives or a visible "demo" state. Track this as an owner decision.
8. [phase1] Validate drafts with the shared Zod schema **on load**, not only on save. Discard invalid or tampered drafts, and store a `schemaVersion` with each one.
9. [phase1] TTL: each draft has `createdAt`/`updatedAt`. Purge drafts older than 30 days at app start and on read. A successful submit deletes the draft and its Blobs.
10. [phase1] "Verilerimi sil" deletes the whole ZARF Akustik IndexedDB database (drafts, Blobs, old outbox rows) and the localStorage consent flags. It is reachable from every form and from the KVKK page, and confirms completion.
11. [phase1] Show a short notice before the first save ("Your answers are stored only on this device for 30 days"), with an option not to save on this device. Do not ask for special-category data (health, etc.) in any form step.
12. [phase1] Do not apply client-side encryption to drafts. A key in the same origin adds nothing against XSS. Rely on requirements 1, 2, 9 and 10 instead.
13. [phase1] Spend no more than the `UploadPolicy` total quota on Blobs. Handle `QuotaExceededError` gracefully, and do not call `navigator.storage.persist()`.
14. [phase1] Include a honeypot field in every form schema now, so phase 2 only adds Turnstile and rate limiting. Reference numbers come from `crypto.randomUUID()` or similar, never a sequence.

**Files (`packages/storage`)**
15. [phase1] The allow-list (per door, in `UploadPolicy`) is JPEG, PNG, WebP, HEIC/HEIF and PDF only. Explicitly reject SVG, HTML, XML, Office files, archives and executables. Add DWG/DXF only after an owner decision and with a magic-byte check.
16. [phase1] The sniffer reads the first ≤ 64 bytes and requires **sniffed type ∈ allow-list AND extension agrees AND declared MIME agrees**. `file.type` is never trusted alone. Signatures: JPEG `FF D8 FF`, PNG `89 50 4E 47 0D 0A 1A 0A`, WebP `RIFF????WEBP`, PDF `%PDF-`, HEIC `ftyp` + `heic|heix|mif1|msf1`. Unit-test with polyglot and renamed fixtures.
17. [phase1] Enforce per-file size, file-count and total-size limits before a Blob is written to IndexedDB.
18. [phase1] Object keys are `<prefix>/<uuidv4>` and never derive from the user's filename. The display name is sanitized: length-capped, control and bidi characters stripped, rendered as text only.
19. [phase1] Previews use `URL.createObjectURL` and `<img>` for images only, revoked on unmount. Never preview PDFs inline in the site, and never use `innerHTML`.
20. [phase2] Server-side enforcement: implement steps 1–8 of §4. Client checks are UX only, and the server re-validates everything with the same `packages/schemas` and `packages/storage` policy.
21. [phase2] Re-encode images to strip EXIF/GPS (requirement 6 of §4), in the sandboxed worker after the scan and before the clean bucket.
22. [phase2] Buckets are private with a deny-public policy, SSE at rest and TLS only. The MinIO console is not internet-exposed, and per-service credentials are least-privilege (API: presign only; worker: quarantine read + clean write).

**Service worker**
23. [phase1] The SW handles **same-origin GET** requests only. Pass everything else through: non-GET, cross-origin (Maps, social), `/api/*`, `/admin/*`, `Range` requests, and responses with `Cache-Control: no-store/private`. Never cache opaque or non-2xx responses.
24. [phase1] Cache names are versioned by build hash and old caches are deleted on `activate`. The precache manifest is generated at build. The SW uses no `importScripts` from third parties. Activate an update (`skipWaiting`) only after the user accepts the update prompt.
25. [phase1] Provide a kill switch: a documented no-op `sw.js` that unregisters itself and clears caches, for recovering from a broken SW. The SW scope matches the deploy base path.

**Third parties**
26. [phase1] Google Maps: before the click, make no request to Google (use a self-hosted static map image). After the click, load the `https://www.google.com/maps/embed?...` iframe with `referrerpolicy="strict-origin-when-cross-origin"`, `loading="lazy"`, `sandbox="allow-scripts allow-same-origin allow-popups"`. Remember consent only if the user ticks "remember", and make it revocable. Always offer an "Open in Google Maps" link.
27. [phase1] Social: plain links or share-intent URLs (`wa.me`, LinkedIn, X, Facebook sharer) with `rel="noopener noreferrer"`, plus `navigator.share`. No SDKs, pixels or embedded widgets. Profile images are self-hosted.
28. [phase1] `dangerouslySetInnerHTML` is allowed only for JSON-LD, serialized with `<` escaped as `<`. Blog content is rendered from trusted repo files through a sanitizing Markdown/MDX pipeline with raw HTML disabled.
29. [phase2] Review Turnstile (Cloudflare) and any error tracker against KVKK (ADR-0003). Scrub PII before anything leaves Turkey, or self-host.

**Logging**
30. [phase1] The redaction list in `@zarf/logger` covers `name, fullName, phone, email, address, message, notes, fileName, lat, lng, ip`, and a test fails when a form schema field is not classified as PII or non-PII. The browser default level in production is `warn`. Correlation ids are random and never derived from identity.
31. [phase2] Server logs live in Turkey with a retention limit. Upload logs record object keys, never filenames or contents.

## 6. Residual risks accepted for phase 1
No HSTS, `nosniff`, `Permissions-Policy` or anti-framing headers (T9 low because phase 1 has no actions). GitHub/Fastly (US) processes visitor IPs as the hosting provider: mention this in the KVKK privacy notice (legal to confirm). Client-side file validation can be bypassed, which is harmless while nothing leaves the device.
