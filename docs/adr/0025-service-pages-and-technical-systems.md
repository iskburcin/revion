# ADR-0025: Service pages, technical systems and process page (module Z4)

- **Status:** accepted
- **Date:** 2026-12-22
- **Supersedes in part:** ADR-0017 (the shared 7-block door template)
- **Builds on:** ADR-0021 (three doors), ADR-0022 (home page, drawing style), ADR-0023 (pre-assessment form)
- **Sources:** brand doc [`docs/brand/zarf-akustik.md`](../brand/zarf-akustik.md) §3, §5.2–§5.4; ZARF brief §5, §6.2–§6.4, §7 (owner's private folder)
- **Reviewed by:** frontend, ux-content and security agents
- **Numbering:** 0024 belongs to the knowledge-centre module, developed in parallel.

## Context
The brief rejects one template copied for three services: a facility manager with a noisy booster pump, a flat owner and a studio owner ask different questions. It also asks for technically correct section drawings and an honest account of the process and of measurement. The 7-step process already lived in the home page messages, so a second page would have duplicated it.

## Decision
1. **Three page components, small shared blocks.** `[door]/page.tsx` only resolves the slug and picks a component from `DOOR_PAGES`. Shared blocks (`door-blocks.tsx`) are those that mean the same on every page: links to the form, solution rows, structure notes, steps, promise, closing.
   - **Mechanical:** equipment schedule → vibration path from machine to pipe to air, each with a section → data for isolator selection → steps around shutdowns → structure.
   - **Building:** drawing of the paths around a wall → kinds of sound → wall, floor, ceiling → six sound bridges → structure → specification with an example room schedule.
   - **Commercial:** insulation and room acoustics as two jobs → six venues read on both axes → box-in-box → reverberation → insulation parts → steps → structure.
2. **Page-specific data** is typed per door in `servicePagesSchema`, not squeezed into one door shape. `StaticContentRepository` checks the ids in that data, and `pickSolutions` / `ScenarioLink` throw on ids named in a page, so a renamed id fails the build.
3. **Scenario → form is a plain link** (`doorFormHref`, `?senaryo=&ses=`), one per scenario, and works without JavaScript. The scenario cards, the building-type selector and their client state are gone. `DoorFormLink` still carries a selection that arrives in the page URL.
4. **Building types** are native `<details>` rows ("yapı tipine göre fark") that link to `/yapi-tipleri/<slug>`. The matrix lives on `/yapi-tipleri` only. A variant now needs both `cause` and `approach`, because there is no general text to fall back to.
5. **Drawings:** eleven inline SVG sections on one 400 × 280 sheet, built from `drawing-kit.tsx`. Ink = structure and mass, accent = isolation (or the bypass path in the flanking drawing). Each SVG is one `role="img"` with a full text alternative. Words are in an HTML legend, so they are translated and readable on phones. No dimensions: they show a principle, not a detail to build from.
6. **`/teknik-sistemler`** shows the eight systems of brand doc §5.4 with purpose, principle, what decides on site, and limit. Three more drawings (resilient ceiling, box-in-box, room reflections) belong to their service pages.
7. **`/nasil-calisiyoruz`** uses the home page's `ProcessDiagram`; both read `getWorkProcess()`. The diagram is horizontal from `xl` (it broke words at 1024 px). The measurement section says in plain words that ZARF is not an accredited body and sets preliminary checks beside accredited measurement (who, what for, limit).
8. **Navigation:** "Nasıl çalışıyoruz" points at the page; "Teknik sistemler" is a row in the Hizmetler menu, so the main menu stays short. The home page links to both pages.
9. **Removed:** `doorHref`, `scenarioFor` and `buildingTypeHref` (left to Z4 by ADR-0022; only tests used them), `resolveDoorText`, `showPackages`, `buildingMatrix` and the door diagrams.

## Consequences
- Adding a service means writing a page component and its data shape. That is deliberate.
- `door.packages` stays in the content for the CMS seed, but no page renders it.
- Phase 2: the CMS has no collections for systems, process and page data yet. They stay in `@zarf/content` until the admin panel needs to edit them.
- Every drawing and technical text is a draft until the owner approves it (`TODO(abi)`): the eleven sections, the isolator data list, the example room schedule, the box-in-box criteria, the measurement wording the check-valve note on the pump row, and the working relationship with accredited bodies.
- One term per part: "izolatör" and "atalet kaidesi"; "takoz" stays in brackets once, in the FAQ and in the knowledge links, because customers search for it.
