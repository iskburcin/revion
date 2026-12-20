# Infrastructure & Deployment

Status: design proposal (DevOps), 2026-11-27. The owner's answers are recorded in the private engineer questionnaire (`docs/private/questions/`, not in git).
Owner inputs: public repo `iskburcin/zarf-akustik`, no domain yet, Cloudflare DNS later, no staging (local → prod),
~50-100 forms/month at first and growing within 5-6 months. KVKK: personal data must stay in Turkey (ADR-0003, still to be written).

## 1. Phase 1: static export on GitHub Pages

**URL:** `https://iskburcin.github.io/zarf-akustik/` until a domain is bought.

**Workflow** (`.github/workflows/deploy-pages.yml`, triggered by a push to `main` and `workflow_dispatch`):
- `permissions: { contents: read, pages: write, id-token: write }`, plus `concurrency: { group: pages, cancel-in-progress: false }`.
- Job `build`: checkout → `pnpm/action-setup` → `actions/setup-node` (`node-version-file: .nvmrc`, pnpm cache) →
  `pnpm install --frozen-lockfile` → lint, typecheck, test, build → Playwright smoke against `apps/web/out` →
  `actions/upload-pages-artifact` (path `apps/web/out`).
- Job `deploy`: `environment: github-pages`, `actions/deploy-pages`. Repo setting: Pages → Source = "GitHub Actions".
- The same CI jobs, without deploy, run on every PR (`ci.yml`). Deploy requires a green build in the same run.

**Base path handling.** There is one variable, `NEXT_PUBLIC_BASE_PATH` (`/zarf` on github.io, empty on a custom domain):
- `next.config`: `output: 'export'`, `basePath` and `assetPrefix` from the variable, `trailingSlash: true` (Pages serves `dir/index.html`), `images.unoptimized: true`.
- Everything that builds URLs by hand must prefix it: the service worker registration path and its `scope`, the SW precache manifest,
  the web manifest `start_url`/`scope`/icons, OG image URLs, `sitemap.xml`, `robots.txt`, canonical and `hreflang` links, and the offline fallback.
- Add `out/.nojekyll` so `_next/` is served, and `404.html` for unknown routes. The locale root `/` redirects to `/tr/` with a static meta-refresh page (there is no middleware).
- The workflow sets the variable from a repo **variable** (`vars.BASE_PATH`), so the domain switch is a settings change, not a code change.

**Custom domain later** (for example `zarfakustik.com`):
1. Verify the domain in GitHub account settings → Pages (prevents subdomain takeover).
2. Add `apps/web/public/CNAME` containing the domain (it ships in `out/`). Set `vars.BASE_PATH` to empty.
3. Cloudflare DNS: `www` CNAME → `iskburcin.github.io`. Apex: a CNAME (Cloudflare flattens it) or A records 185.199.108-111.153.
   Start **DNS-only (grey cloud)** so GitHub can issue its Let's Encrypt certificate, then tick "Enforce HTTPS".
   Optionally switch to orange cloud later (SSL mode "Full (strict)") to get edge cache and security headers via Transform Rules.
   That is acceptable here because the static site carries no personal data.
4. Redirect the apex to `www` (or the reverse) and keep a single canonical host.

Pages limits worth knowing: about 1 GB per site, a soft limit of 100 GB/month of bandwidth, no custom response headers (so the CSP goes in a `<meta>` tag),
and GitHub's terms discourage using Pages mainly to run a commercial business. A company brochure site is generally tolerated.
Fallbacks are Cloudflare Pages or serving `out/` from the Turkish server's Caddy. Both are one workflow change.

## 2. Phase 2: target topology

```
                 Visitors (browser)
                   |            \
     static HTML/JS|             \ form POST, presigned uploads, admin  (personal data)
                   v              v
  +-------------------------+   +------------------------------------------------------+
  | GitHub Pages (global)   |   | Turkish VPS/VDS (Istanbul DC)          api./admin.   |
  | www.<domain>            |   |  Caddy :443  (TLS terminates HERE, Let's Encrypt)     |
  | no personal data        |   |   |-> cms (Payload: API + admin)                      |
  | DNS: Cloudflare, may be |   |   |-> minio (files.<domain>, private, presigned only) |
  | orange cloud            |   |  worker (ClamAV scan, EXIF strip, thumbnails)         |
  +-------------------------+   |  postgres 16   redis   clamav   backup(cron)          |
                                +---------------------------+--------------------------+
  Cloudflare DNS: api./admin./files. = DNS-ONLY (grey cloud)  | encrypted nightly backups
                                                              v
                                 Second Turkish location (another TR provider or region)
```

**(a) Frontend on GitHub Pages and backend elsewhere?** Yes. The browser loads static files from Pages and calls `https://api.<domain>` in Turkey directly.
Personal data goes **browser → Turkish server** and never touches GitHub. Requirements: CORS allow-list (`www.<domain>` only),
CSP `connect-src` and `img-src` limited to `api.`/`files.`, `NEXT_PUBLIC_API_URL` at build time, and the admin panel served from the Turkish server (`admin.<domain>`).
Trade-off: two hosts to operate and no server-side rendering. Neither matters for this site. Moving the frontend to the Turkish server later stays possible.

**Cloudflare proxy caveat.** With the orange cloud on `api.`/`admin.`/`files.`, TLS terminates at a Cloudflare edge, which may sit outside Turkey,
and Cloudflare sees the request bodies in plaintext. That is a cross-border transfer of personal data. So these records stay **grey cloud**,
TLS terminates on the Turkish server, and WAF/rate limiting run on the server (Caddy rate limits, CrowdSec or fail2ban, app-level limits).
Cloudflare data-localisation features are Enterprise-only. Turnstile is acceptable: the widget sends no form fields and the server verifies only a token.
List it in the privacy notice.

**(b) AWS Lightsail with sign-up credits?** Fine for a **dev/demo** environment that uses synthetic data only.
AWS has no Turkey region, so storing *or processing* real personal data there (including SES emails that contain customer details) is a cross-border transfer
under KVKK Art. 9 (standard contract plus notification to the Board, or another legal basis). **Not for production personal data.**
Credits also expire, so the demo must not become a dependency. The same Docker Compose stack runs unchanged on Lightsail and on the Turkish VDS.

**(c) Local (Turkey) database server.** Run the whole backend (API, DB, object storage, worker) on one Turkish KVM VPS/VDS. Splitting DB and app adds latency and cost for no gain at this volume.
- Provider types: Turkish hosting/VDS companies with their own Istanbul data centres, and telco/enterprise clouds (Türk Telekom, Turkcell).
  Names to shortlist and verify: Turhost, Natro, Radore, Güzel Hosting, Turkcell Bulut, Türk Telekom Bulut.
- Selection criteria: data centre physically in Turkey (in writing), KVM (not OpenVZ), NVMe, dedicated IPv4, snapshot/backup add-on, DDoS protection,
  ISO 27001, a data-processing agreement for VERBİS/KVKK, Ubuntu 24.04 LTS images, and hourly or monthly billing without long lock-in.
- Sizing (*estimate*): 4 vCPU, 8 GB RAM, 100-160 GB NVMe. ClamAV alone needs about 1.5-2 GB RAM, and Postgres, MinIO, Payload and Redis fit in the rest.
  50-100 forms/month is tiny, so scale vertically first.
- Price: TRY pricing changes often, so it is not quoted here. Get 2-3 current quotes. The engineer questionnaire budgeted about 20-40 €/month in total (*rough estimate, verify*).

**(d) Corporate email.**
| Option | Cost | Notes |
|---|---|---|
| Cloudflare Email Routing | free | Forward `info@` to existing inboxes. Receive only; sending "as" info@ needs an SMTP provider. |
| Zoho Mail free tier | free (*verify current limits/region*) | Small number of users, web/mobile apps, custom domain. |
| Registrar mailbox (e.g. Hostinger) | low, paid | Simple, bundled with the domain. Check deliverability and storage. |
| Google Workspace / M365 | paid per user | Best deliverability and tooling. |

Recommendation: buy the domain wherever is cheapest (DNS moves to Cloudflare anyway). Start with Cloudflare Email Routing or Zoho free, and move to a paid mailbox when the team grows.
I will set up SPF, DKIM and DMARC (`p=none` → `quarantine`). KVKK: all of these store mail abroad, so **app notifications must not contain personal data**
(send "New lead #R-1234" plus an admin link). Customer replies by email are a residual risk for the KVKK consultant to assess.

## 3. Phase 2 docker-compose services (`infra/compose.prod.yml`)
| Service | Image | Notes |
|---|---|---|
| caddy | `caddy:2` | TLS (Let's Encrypt), reverse proxy, security headers, rate limits. The only service publishing 80/443. |
| cms | `ghcr.io/iskburcin/zarf-akustik-cms:<sha>` | Payload API + admin, `/api/health`, non-root, read-only rootfs. |
| worker | `ghcr.io/iskburcin/zarf-akustik-worker:<sha>` | Quarantine → scan → clean pipeline, BullMQ consumer. |
| postgres | `postgres:16` (pinned minor) | Volume on NVMe, not exposed, `pg_isready` healthcheck. |
| redis | `redis:7` | Queue + rate-limit store, AOF on, password, internal network only. |
| minio | `minio/minio` (pinned tag) | Buckets `zarf-private` (quarantine/clean) and `zarf-public`. Lifecycle rules. |
| clamav | `clamav/clamav` (pinned) | `clamd` on an internal port, freshclam updates. |
| backup | small cron image (pg_dump + restic) | Nightly encrypted backups to the second Turkish location. |
| uptime-kuma *(optional)* | `louislam/uptime-kuma` | Internal checks and Telegram alerts. |

Networks: `edge` (caddy only) and `internal` (all services). Every service has a healthcheck and `restart: unless-stopped`,
plus logging driver `json-file` with `max-size: 10m, max-file: 5`. Secrets live in `/opt/zarf-akustik/.env` (mode 0600, never in the repo).
Local dev uses `infra/compose.dev.yml` with the same services plus Mailpit, so phase 2 dev needs no cloud.

## 4. CI/CD stages
1. **PR (`ci.yml`)**: install (frozen lockfile, Turbo cache) → lint → typecheck → unit tests + coverage → build → Playwright smoke → security
   (CodeQL, gitleaks, `pnpm audit --prod`, Dependabot). A green run and owner review are required to merge (branch protection on `main`).
2. **main, phase 1**: the same checks → deploy to Pages.
3. **main, phase 2**: the same checks → build images (buildx, cache) → Trivy scan (fail on HIGH/CRITICAL with a fix) → push to `ghcr.io` tagged `sha` →
   job with `environment: production` (required reviewer = owner) → SSH as an unprivileged `deploy` user → `docker compose pull` →
   one-off `cms migrate` (forward-only, backward-compatible migrations) → `docker compose up -d` → poll `/api/health` →
   on failure, re-deploy the previous `sha`. A pre-deploy `pg_dump` runs before any migration.
4. Minimal workflow `permissions`, actions pinned by SHA, an SSH key scoped to the deploy user (`command=`-restricted if feasible), and the server host key pinned in `known_hosts`.

## 5. Observability
- Logs: pino JSON to stdout with `requestId`/`correlationId` and PII redaction (`@zarf/logger`) → Docker json-file with rotation. Later, Loki + Grafana on the same server if RAM allows. **App logs are kept 30 days.** The audit log lives in Postgres (retention per the KVKK consultant, proposed 2 years).
- Errors: SaaS Sentry stores data abroad, and stack traces or breadcrumbs can carry personal data. Prefer self-hosted **GlitchTip** on the Turkish server when it is needed. Until then, rely on error-level logs and alerts.
  Frontend errors can go to `POST /api/client-logs` (redacted, rate-limited).
- Uptime: an external free monitor (e.g. UptimeRobot or Better Stack) pings `https://api.<domain>/api/health` and `www`. The pings carry no personal data. Alerts go to Telegram/e-mail.
- Host: disk, RAM and CPU alerts (node-exporter, or the provider's monitoring). ClamAV signature age and backup success also raise alerts.

## 6. Backups & disaster recovery
- Postgres: nightly `pg_dump -Fc` → restic (encrypted, key held offline by the owner) → **second Turkish location**. Backups contain personal data, so the off-site copy must stay in Turkey too.
  Retention: 7 daily, 4 weekly, 6 monthly. Add WAL archiving (pgBackRest) later if a recovery point objective (RPO) under 24 h is needed.
- MinIO: nightly `mc mirror` of `zarf-private/clean` and `zarf-public` to the same off-site target. Lifecycle rules delete expired leads' files.
- Provider snapshots weekly, as a fast host-level rollback (not a replacement for off-site backups).
- **Monthly restore test** into a throwaway container, logged in `docs/devops/restore-log.md`. Targets: RPO 24 h, recovery time objective (RTO) 4 h.
- Restic keys, the `.env` copy and the runbook live in the owner's password manager (Bitwarden or similar) with 2FA.

## 7. Decisions needed / next ADRs
- ADR-0003 KVKK data residency (referenced in CLAUDE.md, not yet written): grey-cloud rule, no personal data on AWS, email or Sentry.
- ADR: frontend host (Pages now, re-evaluate at launch) and Turkish VDS provider choice after the quotes.
- The owner should confirm with a KVKK consultant whether Turnstile and the mailbox provider need listing as processors or as cross-border transfers.
