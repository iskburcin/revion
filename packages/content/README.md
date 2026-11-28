# @revion/content

Phase-1 site content as typed data: lobby doors, packages, stepper form definitions, blog posts (TR/EN) and site settings.

- **Website:** `apps/web` loads it through `StaticContentRepository`, which validates everything with `@revion/schemas` at build time.
- **CMS:** `apps/cms/src/seed/run.ts` imports it to seed a new environment (`pnpm seed`).

Edit content here until the client takes over editing in the admin panel.
