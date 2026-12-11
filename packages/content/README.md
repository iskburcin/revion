# @revion/content

Phase-1 site content as typed data: lobby doors, packages, stepper form definitions, blog posts (TR/EN) and site settings.

- **Website:** `apps/web` loads it through `StaticContentRepository`, which validates everything with `@revion/schemas` at build time.
- **CMS:** `apps/cms/src/seed/run.ts` imports it to seed a new environment (`pnpm seed`).

Edit content here until the client takes over editing in the admin panel.

## Door pages (ADR-0017)
- `doors.ts`: the five doors with all seven blocks. Copy comes from brief v3 §5 and §6 only: no figures, thickness, dB values or experience claims (tests enforce it).
- Door × building-type `variants` are drafts: `TODO(client S42)`. An empty pair shows the general text.
- `showPackages` stays `false` until client question S23 is answered.
- `faqs.ts`: door FAQs are verbatim brief §7.3 answers, linked to the knowledge centre with `knowledgeSlug`.
- `door-terms.ts`: the knowledge-centre slugs used by the door pages. Rename a slug here only.
- `door-building-matrix.ts`: stub summary of brief §6 for the İnşaat door matrix, to be replaced by the building-types module's data.
