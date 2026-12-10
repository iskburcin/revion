# ADR-0014 — Building-type pages, URL slugs and the matrix component (brief v3 §6)

- Status: accepted (2026-12-10)
- Builds on: [ADR-0013](0013-five-doors-and-shared-vocabulary.md) (the `BUILDING_TYPES` keys).
- Context:
  - Brief v3 builds the site on two axes. Axis 2 is the building type: six structural systems plus "Bilmiyorum".
  - §6 gives each system the same pattern: where the problem appears → solution direction → watch-outs → when measurement is needed → form.
  - §10 asks for search-friendly page titles, e.g. "Hafif çelik yapılarda ses yalıtımı".
  - §5.3 asks for a matrix on the İnşaat door: "Yapı sisteminize göre yalıtım yaklaşımı".
  - Client question S41 (separate pages or one page with collapsible sections) is still open. The suggested default is separate pages.
  - The menu (Lobby module) and the door pages (Solutions module) link to these pages, so the URLs must be fixed early.

## Decision
- **One page per known system** at `/<locale>/yapi-tipleri/<slug>/`, plus an index at `/<locale>/yapi-tipleri/`. This is the S41 default.
  `unknown` gets no page. The index shows the "Bilmiyorum" hint instead and links to `/on-analiz` with no building type.

  | key (`BUILDING_TYPES`) | slug | H1 (tr) |
  |---|---|---|
  | `concrete` | `betonarme` | Betonarmede darbe sesi ve ses yalıtımı |
  | `light-steel` | `hafif-celik` | Hafif çelik yapılarda ses yalıtımı |
  | `steel-frame` | `celik-karkas` | Çelik karkas yapılarda ses ve titreşim yalıtımı |
  | `timber-clt` | `ahsap-clt` | Ahşap ve CLT yapılarda ses yalıtımı |
  | `masonry-aac` | `yigma-gazbeton` | Yığma ve gazbeton yapılarda ses yalıtımı |
  | `prefab-panel` | `prefabrik-panel` | Prefabrik ve sandviç panel yapılarda ses ve titreşim yalıtımı |

  - Slugs are Turkish kebab-case without diacritics. They are the same in both locales, like the door slugs.
  - `hafif-celik` is used rather than `lgsf`, because people search for the Turkish words.
  - Slugs live in `buildingTypeSlugs` (`@revion/content`). Links go through `buildingTypePath()` / `BUILDING_TYPES_PATH` in `apps/web/src/lib/building-types.ts`. Nothing else hard-codes them.
- **Content model** `buildingTypePageSchema` in `@revion/schemas`:
  - `id`, `slug`, `order`, `icon`;
  - `title` (H1);
  - `examples?`, `problem`, `solutionDirection[]`, `watchOuts[]` (may be empty), `measurementNote?`;
  - `summary.{problem, approach}` (matrix row);
  - `relatedDoors[]`;
  - `diagram?` (always captioned "Örnek şema");
  - `seo.{title, description}`.

  The content is in `packages/content/src/building-types.ts`.
- **Copy rules.** The text is from brief §6.
  - Where §6 has no text, the wording comes from §7.3, or the block is hidden and marked `TODO(client)`.
  - "When measurement is needed" is the same for every type. It is three unchanged §7.3 sentences (`buildingTypes.measurementBody`).
  - Every page says "Bu tür yapılarda proje bazlı hesapla ilerliyoruz" (§6). There are no experience claims until S43 is answered.
  - A unit test fails if the content contains a digit, a dB value, a guarantee, or an experience claim.
- **CTA** `/on-analiz?yapi=<key>` (built by `preAnalysisHref()`). `unknown` is never passed on.
- **Matrix component** `BuildingTypeMatrix` (`apps/web/src/components/building-types/building-type-matrix.tsx`):
  - Async server component.
  - Props: `locale` (required), `headingLevel` (`'h2'` default, `'h3'` inside a door section), `id` (heading id, default `building-type-matrix`), `className`.
  - Rows come from the building-type pages, so there is one source.
  - Layout: a table from `md` up, stacked cards on phones.
  - `BuildingTypeMatrixView` is the pure presentational part. It is used in tests and is available if a caller already has rows.
- **Repository port** `ContentRepository` gains `listBuildingTypes()`, `getBuildingTypeBySlug()` and `getBuildingType()`. The static adapter checks that:
  - every known key has exactly one page;
  - the slugs are unique;
  - every related door exists.

## Consequences
- Door pages and the menu can link to a building type before the CMS knows about it.
- Phase 2: a CMS collection with the same fields replaces the static file behind the same port. The Admin module adds it.
- If S41 is answered "collapsible sections on one page", the same content renders on the index. The detail URLs then become anchors. They would need redirects, so decide before launch.
- Changing a slug after launch needs a redirect. Treat the table above as stable.
