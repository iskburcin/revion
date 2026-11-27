# ADR-0003 — KVKK: personal data stays in Türkiye

- Status: accepted (2026-11-27, owner decision; legal confirmation TODO)

## Context
Leads contain names, phone numbers, addresses, photos of homes and drawings. Storing or processing them abroad is a cross-border transfer under KVKK (standard contract + notification to the Board).

## Decision
- Database, object storage, API, workers, backups and transactional mail/SMS that carry personal data run on infrastructure **located in Türkiye**.
- The static frontend may stay on GitHub Pages / a CDN: it never receives personal data. The browser talks to `api.<domain>` (Türkiye) directly.
- `api.`, `admin.`, `files.` DNS records are **DNS-only (grey cloud)** on Cloudflare: proxying would terminate TLS outside Türkiye.
- AWS Lightsail credits may be used for **dev/demo with synthetic data only** (no AWS region in Türkiye).
- Logs never contain PII (`@revion/logger` redaction, enforced by a unit test covering every `pii` form field).
- Third parties (Google Maps, social) are click-to-load; no analytics/pixels in phase 1; fonts self-hosted.

## Consequences
+ No cross-border transfer paperwork for the core system.
− Turkish VPS/VDS provider and managed services must be chosen (see `docs/devops/infrastructure.md`).
− Turnstile / error trackers need a KVKK review before use (self-hosted GlitchTip preferred).
