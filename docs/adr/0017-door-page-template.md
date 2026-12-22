# ADR-0017 — Door page template (brief v3 §5)

- Status: superseded in part by [ADR-0025](0025-service-pages-and-technical-systems.md) (2026-12-22): the shared 7-block layout, the building-type selector and the matrix on the door page are gone; the URL contract, the promise box and the knowledge links stay. Accepted 2026-12-11.
- Builds on: ADR-0006 (lobby doors) and ADR-0013 (five doors, shared vocabulary).
- Numbering: 0014–0016 are left to the lobby, building-types and knowledge-centre modules, which were developed in parallel.

## Context
- Brief v3 §5 gives every door page the same seven blocks:
  1. a problem headline;
  2. scenario cards (the choice is carried to the form);
  3. a "Yapınız hangisi?" selector that swaps the "neden oluyor" and "ne yaparız" texts;
  4. the cause, with an example drawing and "?" buttons;
  5. 4–6 solution layers with detail in an expandable panel;
  6. the process and a "Ne vaat ederiz, ne etmeyiz" box;
  7. the form, a door FAQ of 3–4 questions linked to the knowledge centre, an "other doors" strip and a sticky button on phones.
- The site is a static export (ADR-0002), so there is no server to read the query string.
- Texts per door × building type (5 × 6) are drafts waiting for the client (S42).
- The old packages wait for client decision S23.

## Decision
- **One template, data-driven.** `doorSchema` (`packages/schemas/src/door.ts`) carries every block:

  | Block | Field |
  |---|---|
  | 1 | `hero.title` (the problem, not a product) |
  | 2 | `problems` (3–5 scenario cards; the ids are the `?senaryo=` values) |
  | 3, 4, 5 | `variants`: partial record of known building type → `{ cause?, approach? }`, empty falls back to the general text |
  | 4 | `cause.{text, terms, diagram, parts}` |
  | 5 | `approach`, `solutions` (4–6, optional `detail` + `terms`), `note`, `buildingMatrix` flag |
  | 6 | `process`, `promise.{will, wont}` |
  | 7 | `faqs` (≤ 4, each with `knowledgeSlug`) |

  - Existing field names (`problems`, `solutions`, `hero`) are kept, so the CMS collection and seed keep working.
  - `resolveDoorText(door, building)` holds the fallback rule.
- **State lives in the URL.** `?senaryo=` and `?yapi=` (`door-query.ts`: `parseDoorQuery`, `doorFormHref`).
  - The HTML is rendered without a selection (general text, good for search).
  - Small client islands read `location.search` through `useSyncExternalStore` and update it with `history.replaceState`: no navigation, no scroll jump, no history entry per click.
  - Unknown values are dropped on read and never echoed.
  - Every form link carries the selection, so the form module can pre-fill it.
- **Server first.**
  - Layers, the promise box, the matrix and the FAQ are server components; their panels use `<details>`, so they need no JS.
  - Only the scenario cards, the building selector, the variant texts and the form links are client components. They receive already-localised strings.
- **Example drawings** (`door-diagram.tsx`):
  - five simple SVG sections, labelled "Örnek şema" (brief §1);
  - numbered markers in the drawing, a numbered legend from content with "?" links;
  - no text inside the SVG, so it stays readable at 320 px;
  - a test keeps the legend length equal to the marker count.
- **Knowledge links.**
  - Slugs live in one place (`packages/content/src/door-terms.ts`) and match the knowledge-centre table.
  - `TermLink` is a plain link for now and is replaced by the knowledge centre's `<Term>` popover after merge.
- **Content rules enforced by tests:**
  - no digits or forbidden claims in door copy (brief §1, §12);
  - FAQ answers are verbatim brief §7.3;
  - packages are hidden (`showPackages` defaults to `false`);
  - only the İnşaat door shows the matrix.

## Consequences
- A new door or a client copy change is a content edit; the page needs no change.
- Variant texts can be filled pair by pair. An empty pair is never wrong, only general.
- The İnşaat matrix uses a stub summary of brief §6 until the building-types module's matrix is merged; the swap is local to the door page.
- The CMS needs the new fields (see the "CMS changes needed" list in the M2 changelog) before phase 2 can edit door pages.
