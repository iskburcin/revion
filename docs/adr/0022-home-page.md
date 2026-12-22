# ADR-0022: ZARF home page, header IA and mobile action bar (module Z3)

- **Status:** accepted
- **Date:** 2026-12-20
- **Supersedes:** ADR-0008 and ADR-0016 (the "lobby": building map, five-door finder, decibel box, team strip)
- **Sources:** brand doc [`docs/brand/zarf-akustik.md`](../brand/zarf-akustik.md) §3–§5; ZARF brief §6.1–§6.5, §8–§9 (owner's private folder)
- **Reviewed by:** frontend, ux-content and security agents

## Context
The rebrand (ADR-0019) asks for a calm, technical home page: one clear message, two actions, the three service areas on the first screen, the 7-step process as a diagram, example scenarios that never read as client references, a technical comparison that explains each material's right use and its limits, and a mobile layout designed for phones, with a sticky action bar that never covers content. The Revion lobby (sound-path illustration, five-door "solution finder", decibel box, knowledge cards) no longer fits the three-door IA (ADR-0021).

## Decision
1. **Sections** (`apps/web/src/app/[locale]/page.tsx`, components in `src/components/home/`):
   1. **Hero:** eyebrow = `site.activityShort`; H1 = brief §6.1 headline; sub-copy = `site.heroSubtitle` (brief text, content data); "Projenizi Değerlendirelim" → pre-assessment, "WhatsApp ile İletişime Geçin" → wa.me. `HeroFacts` adds the service region, the accredited partner **only when `trust.turkakPartner` is set**, and the slogan only where `sloganPlacements` includes `hero`. A technical-section drawing (`SectionDrawing`, inline SVG, numbered callouts with an HTML legend so it stays translatable). A row with the three service areas closes the hero.
   2. **Hizmetler** (`ServiceAreas`): the three doors with their `scope` sub-items. Mekanik ve Endüstriyel comes first and is the widest column (half the 12-column grid from `lg`, accent rule, larger type).
   3. **Nasıl çalışıyoruz** (`ProcessDiagram`): the 7 steps of brief §6.3 on one line with numbered nodes, horizontal from `lg`, a vertical timeline below; grouped into three phases. The measurement step has a dashed node ("only where required"). The measurement principle (preliminary data ≠ accredited report) follows. The component is reusable for the `/nasil-calisiyoruz` page (Z4).
   4. **Örnek uygulama senaryoları** (`CaseScenarios`): the `CaseScenario` seeds as problem → application → aim rows, each with an "Örnek senaryo" badge; a `kind: 'real'` case shows "Vaka analizi".
   5. **Teknik karşılaştırma** (`TechnicalComparison`): foam vs insulation, single layer vs mass-spring-mass, rigid vs decoupled fixing, machine on the floor vs spring-isolated inertia base. The common side always states its right use before its limit. Small decorative SVG figures (`ComparisonFigure`).
   6. **FAQ teaser** (first 4 site FAQs, link to the knowledge centre) and a **closing CTA** with the service region (`#hizmet-bolgeleri`, linked from the footer).
2. **Visual language:** Swiss 12-column grid, hairline rules and numbered kickers (`SectionHeading`) instead of repeated rounded cards; drawings use `currentColor` + accent so dark mode needs no extra rules; no animation except arrow nudges, which `motion-reduce` disables.
3. **Header IA:** "Hizmetler" dropdown (three doors with their first sub-items, Mekanik first) + Nasıl çalışıyoruz · Bilgi Merkezi · İletişim + "Ön Değerlendirme Talep Et". "Yapı tipine göre" left the main menu; those pages stay in the footer, sitemap and door pages. The dropdown closes on Escape (focus returns to its button), outside click and tabbing out.
4. **Mobile action bar:** "Ön Değerlendirme Talep Et" + "WhatsApp" below `lg`, safe-area insets on all sides, and a spacer of equal height so the last content is never covered. Below 400 px it shows "Ön değerlendirme". **Form pages** (`/on-analiz`, `*/kesif`) render no bar at all: they have their own actions. Door pages keep their own door-aware bar.
5. **Messages:** a new `home` namespace replaces `lobby`; `nav.solutions` → `nav.services`; new `nav.ctaShort`, `nav.newTab`. `ROUTES.howWeWork` is `/#nasil-calisiyoruz` until Z4 adds the page.
6. **Brand guard:** "TÜRKAK" is allowed in the message catalogue only at the key `home.hero.partner` (checked by key path), the flag-gated line.

## Consequences
- Removed: `components/lobby/*` (sound paths, solution finder, decibel box) and their tests. `doorHref`/`scenarioFor` stay in `lib/site-links.ts` for door-page deep links; Z4 decides whether to keep them.
- The footer's `nav.cta` label changed with the header ("Ön Değerlendirme Talep Et"); "Ücretsiz" was dropped because the brief does not promise a free assessment.
- Case scenarios, comparison rows and the drawing are drafts until the owner's technical review (`TODO(abi)`); real project photos (brief §8) replace nothing yet, they are added as permitted cases.
- Open owner questions: is the slogan wanted in the hero (Z-S10)? Is the pre-assessment free (then "Ücretsiz" can return)? Real, permitted projects for "Vaka analizi" (Z-S7)?
