# @revion/content

Phase-1 site content as typed data: lobby doors, packages, stepper form definitions, blog posts (TR/EN), site settings and the Bilgi Merkezi (`knowledge/`: 35 questions, 16 glossary terms, category labels).

- **Website:** `apps/web` loads it through `StaticContentRepository`, which validates everything with `@revion/schemas` at build time.
- **CMS:** `apps/cms/src/seed/run.ts` imports it to seed a new environment (`pnpm seed`).

## Building types (ADR-0014)
`src/building-types.ts` holds the six building-type pages and their URL slugs (`buildingTypeSlugs`). Copy comes from brief §6 only: no thicknesses, dB values or experience claims. Where the brief has no text, leave the field empty and mark `TODO(client)`. A web unit test enforces this.

## Knowledge centre (ADR-0015)
**`knowledge/questions.ts` is the brief's §7.3 text verbatim.** Do not reword it: a checksum test fails on any change, and the client must approve every edit first (ADR-0015).

Edit content here until the client takes over editing in the admin panel.

## Door pages (ADR-0017)
- `doors.ts`: the five doors with all seven blocks. Copy comes from brief v3 §5 and §6 only: no figures, thickness, dB values or experience claims (tests enforce it).
- Door × building-type `variants` are drafts: `TODO(client S42)`. An empty pair shows the general text.
- `showPackages` stays `false` until client question S23 is answered.
- `faqs.ts`: door FAQs are verbatim brief §7.3 answers, linked to the knowledge centre with `knowledgeSlug`.
- `door-terms.ts`: the knowledge-centre slugs used by the door pages. Rename a slug here only.
