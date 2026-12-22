# @zarf/content

Phase-1 site content as typed data: lobby doors, packages, stepper form definitions, site settings and the Bilgi Merkezi (`knowledge/`: 10 articles, 12 FAQ entries, the topic map and the "?" glossary, TR/EN).

- **Website:** `apps/web` loads it through `StaticContentRepository`, which validates everything with `@zarf/schemas` at build time.
- **CMS:** `apps/cms/src/seed/run.ts` imports it to seed a new environment (`pnpm seed`).

## Building types (ADR-0014)
`src/building-types.ts` holds the six building-type pages and their URL slugs (`buildingTypeSlugs`). Copy comes from brief §6 only: no thicknesses, dB values or experience claims. Where the brief has no text, leave the field empty and mark `TODO(client)`. A web unit test enforces this.

## Knowledge centre and FAQ (ADR-0026)
- `knowledge/articles/`: one file per article, Turkish and English side by side. `index.ts` sets the display order and builds `postsTr` / `postsEn`. It also holds `legacyPostSlugs` (old blog URL → article).
- **Write a section** as `## Heading {#anchor}`. Use the same anchors in both languages; tests compare them.
- **Link inside the site** without a language: `[text](/yapi-akustigi/)`. The page adds the base path and language.
- `knowledge/faq.ts`: the 12 questions of `/sss/`. Answers are conditional, with no figures and no promise (tests).
- `knowledge/topics.ts`: old question slug → article section or FAQ entry. Glossary, door pages and the form link through these slugs. Move an answer by changing its target here; the build fails if the target does not exist.
- Technical statements need the owner's approval before a change goes live.

Edit content here until the client takes over editing in the admin panel.

## Service pages (ADR-0021, ADR-0025)
- `doors.ts`: the three service doors with `scope`, scenarios, solutions, building-type `variants`, promise and steps. `legacyDoorSlugs` maps the retired door URLs to the new doors (redirect pages).
- `service-pages.ts`: what only one page has: equipment schedule and isolator data (mechanical); sound kinds, surfaces, sound bridges and the example room schedule (building); the two jobs, venues, box-in-box and reverberation (commercial). Scenario and solution ids are checked at build time.
- `systems.ts`: the eight technical systems of `/teknik-sistemler`. `drawing.parts` is the numbered legend: its order and length must match the callouts of the same drawing in `apps/web/src/components/systems/drawings.tsx` (tested).
- `process.ts`: the seven steps and the measurement approach. **The only source** for the home diagram, `/nasil-calisiyoruz` and the step titles on the service pages.
- No figures, dB values or absolute claims (tests enforce it); ZARF is never described as accredited. All technical texts wait for the owner's approval (`TODO(abi)`).
- `faqs.ts`: door FAQs are verbatim brief §7.3 answers, linked to the knowledge centre with `knowledgeSlug`. `door-terms.ts`: the knowledge-centre slugs the pages use; rename a slug there only.
- `packages` is seeded to the CMS but not shown on the site until client question S23 is answered.

## Company, flags, legal pages, cases (ADR-0021)
- `site.ts`: activity line, tax office (VKN `TODO(abi Z-S1)`), slogan placements (`TODO(abi Z-S10)`).
- `flags.ts`: payment badges, instalments and the accredited partner, all off until the contract or a verified lab exists.
- `legal-pages.ts` + `legal/bodies-{tr,en}.ts` (Z7, ADR-0024): the nine corporate/legal texts, all `draft` until a lawyer approves them. English is a short summary (`TODO(abi Z-S9)`).
  - Notes (`TODO(abi)`, `TODO(hukuk)`) live in HTML comments and are never rendered.
  - `<!-- if:paymentBadges|installments|email|domain|vkn -->…<!-- /if:… -->` blocks show only with that flag or value.
  - `{{legalName}}`, `{{address}}`, `{{email}}` and the other tokens are filled from `site.ts`.
  - The web resolver (`apps/web/src/lib/legal-body.ts`) fails the build on anything unknown or left over.
- `cases.ts`: three illustrative scenarios ("Tipik bir uygulamada…", no client claims, no figures).

## Pre-assessment form (ADR-0018, ADR-0023)
- v3 (ADR-0023, brief §6.6): stages `project` (spaceType, noiseType), `symptom` (options with `when` on noiseType) and `contact`. `scenarioAnswers` maps door scenarios (`?senaryo=`) to stage 1–2 answers. `preAssessmentNotes` holds the result-screen note per source. The paragraph below describes v2 and is kept for history.
- `forms/pre-analysis.ts`: the shared 3-step form (brief §8). `preAnalysisForm()` builds one definition per door. Only the scenario options (the door's `problems`) and the upload policy differ.
- Step 1 field ids (`scenario`, `noiseType`, `buildingType`) are the pre-fill contract with `?senaryo=&ses=&yapi=` (`PRE_ANALYSIS_FIELDS` in `@zarf/schemas`).
- Only name, phone, city and KVKK consent are required (S29). The e-mail field is shown only for the e-mail channel (`showIf`, S26).
- `forms/shared.ts`: guides, including the optional sound-meter tip (v1 Q42).
- Change a question: edit the factory and bump `VERSION`, so old drafts are discarded and the CMS stores the new definition version with each lead.

## Brand system (ADR-0020)
`src/brand.ts` is the **logo vector master** and the brand colours, imported as `@zarf/content/brand`:
- `brandWordmark` (geometry), `brandIcon`, `brandColors`;
- the SVG builders `wordmarkSvg`, `wordmarkMarkup` and `iconSvg`.

The website logo, the admin logo and the static files in `apps/web/public` (`brand/*.svg`, `icon*.svg`, `og-image.*`) are all drawn from it.

After any change, run `pnpm --filter @zarf/web brand:assets` and commit the outputs. A drift test fails otherwise. Keep the file dependency-free and free of non-erasable TypeScript (no enums or namespaces), because the asset script imports it with Node's type stripping.
