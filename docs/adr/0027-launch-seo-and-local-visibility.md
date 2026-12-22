# ADR-0027: Launch readiness, structured data and local visibility (module Z8)

- **Status:** accepted
- **Date:** 2026-12-22
- **Amends:** ADR-0002 (custom domain steps), ADR-0019 (base path in CI)
- **Sources:** brand doc [`docs/brand/zarf-akustik.md`](../brand/zarf-akustik.md) §1, §7; ZARF brief §9 (owner's private folder)
- **Reviewed by:** devops, security and ux-content agents

## Context
The site must be able to move from `https://<user>.github.io/<repo>` to its own domain, which is not bought yet. Four things stood in the way:
- The documented switch ("set `vars.BASE_PATH` to empty") could not work: GitHub expressions treat an empty value as unset, so the repository name came back.
- A manual CI run did not deploy, so a changed variable had no effect until the next push.
- CI ran the unit tests with the deploy base path set, and three legal-page tests fail then. The first merge to `main` would not have deployed.
- The docs asked for a `CNAME` file. GitHub ignores it when an Actions workflow publishes the site.

## Decision
1. **One setting.** The repository variable `SITE_URL` decides the address. `ci.yml` derives `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_BASE_PATH` from it. Unset means today's `github.io` address, so nothing changes until the owner sets it.
2. **Checked pair.** `apps/web/scripts/site-address.mjs` rejects a wrong pair (http, a path in the origin, a base path on a custom domain). `next.config.ts` and `postbuild.mjs` read the address through it.
3. **Audited output.** `scripts/seo-audit.mjs` reads the finished export and fails on a wrong canonical, hreflang, `og:url`, sitemap, robots, manifest, service worker or redirect address, on dead links and anchors, on more or fewer than one H1, and on missing, duplicate or badly sized titles and descriptions. CI runs it after each build.
4. **Canonical host:** `https://www.zarfakustik.com`, as in the brand doc. GitHub redirects the bare domain to it. The code accepts either; the runbook names one.
5. **Manual deploy.** A manual run on `main` deploys. The deploy target is unchanged.
6. **hreflang** gains `x-default` → Turkish. The brand suffix is dropped from a title that would exceed 65 characters.
7. **LocalBusiness** (`HomeAndConstructionBusiness`) on the home and contact pages is one entity with one `@id`. It has only confirmed facts: names, phone, address parts read from the site address, provinces served. **Left out until confirmed:** opening hours (shown on the site but not confirmed), coordinates, e-mail, tax number, price range, ratings, and `sameAs`, because the social accounts still carry the old name. E-mail, tax number and coordinates appear when `site.ts` has them.
8. **Breadcrumbs** on pages with a real parent or back link: service pages, building types, articles, service area. Article and FAQPage data are unchanged.
9. **One service-area page**, `/hizmet-bolgesi`, instead of city pages: what happens at each distance, what is settled remotely and on site, what to prepare. Typed data in `packages/content/src/service-area.ts`; no fee, visiting day or response time is stated. `ROUTES.serviceAreas` points to it, so the footer links there; the home page block links to it.
10. **Zod without `Function()`.** `packages/schemas` sets `jitless`: Zod's probe caused a CSP violation on every page.
11. **Service worker.** On a first visit the page reloaded itself when the worker took over. It now reloads only when a worker is replaced.

## Consequences
- The owner's steps are in [`docs/devops/yayin-rehberi.md`](../devops/yayin-rehberi.md). Nothing was bought, registered or changed at a provider.
- From the repository rename until the certificate is issued the site is broken: pages still use the old base path, and the CSP upgrades assets to https. The runbook does everything else first and groups those four steps.
- DNS records come before the domain setting, unlike GitHub's advice, because the domain is verified first. Until mail is set up, SPF `-all` and DMARC `reject` block forged mail.
- CI never cancels a run on `main`, since it may be deploying.
- The nine corporate pages, `/iletisim` and `/hakkimizda` included, stay out of search until a lawyer approves them.
- On the custom domain, form drafts keep personal fields in the visitor's own browser (ADR-0005).
- English pages stay indexable although the language switch is hidden (open question Z-S9).
- All pages share one social image.

## Verification (2026-12-22)
Lighthouse (headless Chrome, simulated throttling) on the local static export with gzip, custom-domain mode. One run per page; the live site was not measured.

| Page | Mobile performance | Desktop performance | Accessibility, best practices, SEO (both) |
|---|---|---|---|
| Home | 97 | 100 | 100 |
| `/mekanik-endustriyel` | 99 | 100 | 100 |
| Article (hydrophore room) | 99 | 100 | 100 |
| `/on-analiz` | 100 | 100 | 100 |
| `/sss` | 100 | 100 | 100 |
| `/hizmet-bolgesi` | 100 | 100 | 100 |

The SEO audit (110 pages, 0 problems) and Playwright (229 passed) ran in both address modes.
