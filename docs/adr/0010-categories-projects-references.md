# ADR-0010 — Categories, portfolio projects and curated references

- Status: accepted (2026-12-01)
- Context: the owner wants a portfolio (projects with images + text), blog categories and templates, and the ability to choose which projects / posts appear on which page — per language. Detailed design: `docs/private/developer/08-cms-content-model.md` §8.1–8.5 (DBA).

## Decision
- **Constants live in `@revion/schemas`** (`CATEGORY_SCOPES`, `PROJECT_TEMPLATES`, `BLOG_TEMPLATES`, `REFERENCE_TARGETS`, `TR_PROVINCE_OPTIONS`) so the CMS selects and the website renderers cannot drift.
- **`categories`**: one shared taxonomy with `scope` blog / project / both, localized name + slug, max 2 levels (hook rejects self-parent, deeper nesting and incompatible scopes).
- **`projects`** (drafts + versions): localized title / summary / story / captions; images shared across languages; templates gallery-first / story / before-after; location = province (plate code) + optional district, year only. Publishing is refused (`projectPublishIssues`) without cover, publish date, template minimums and a KVKK basis; phone numbers / e-mails in public text are blocked. The `consent` group is never readable by the public API.
- **Blog posts** gain `categories` (scope blog/both) and `template`. The legacy free-text `category` stays one release; the migration converts distinct (tr, en) pairs into categories (`planBlogCategories`, same planner used by `pnpm seed`).
- **References** = `featuredRefs()` array rows `{ item (projects | blog-posts), showIn: tr/en[] }` on `doors.featured` (max 6, limited to items tagged with that door) and `site-settings.lobbyFeatured` (max 8). The site resolves them with the pure `resolveRefs()` (in `@revion/schemas`): a row shows in a language only if selected **and** the item is published with non-empty text in that language (no fallback), dedupe, order, cap.
- Deleting a referenced project / post: editors are blocked with the list of places; owners may force (audited; the resolver drops the dangling row).

## Consequences
- The website reads these when it switches to the CMS repository (phase 2); the static export resolves references at build time, so changes need a rebuild.
- `down()` of the generated migration was patched to `DROP CONSTRAINT IF EXISTS` (Payload drops FKs via CASCADE first).
