# ADR-0008: Wide layout and lobby sections adapted from industry references

- Status: accepted (2026-12-01); lobby sections partly superseded by [ADR-0016](0016-lobby-brief-v3.md) (2026-12-10): the hotspot cross-section became the sound-path diagram, the dB slider became a static decibel box, the finder has three questions. Lobby sections superseded by [ADR-0022](0022-home-page.md) (2026-12-20).

## Context
The owner asked for two things: use the side space on large screens instead of a narrow centred column, and adopt features that leading noise and vibration control sites offer and we don't. Pages reviewed:
- mecanocaucho.com
- wakefieldacoustics.co.uk
- merford.com
- kineticsnoise.com (via a browser; it refuses automated fetches)
- armacell.com (refuses automated fetches; not reviewed)

## Decision
- **Container:** `max-w-[100rem]` (1600 px) with fluid gutters (`px-4 → 2xl:px-16`). Long-form text keeps its own narrower measure.
- **Hero:** two columns from `lg`. Brand line and two CTAs ("Ücretsiz ön analiz" plus a phone button) with a "no obligation" note, as on Merford. Opposite them, an interactive **building cross-section**, after Mecanocaucho's plant-room hotspot image: 4 hotspots link to the 4 doors, with a text list as the mobile and screen-reader fallback. The drawing is our own SVG; nothing is copied from the reference sites.
- **"Çözümler" mega menu** in the header (Kinetics and Mecanocaucho pattern): 4 doors with icon and one-line teaser on desktop, a drill-down list on mobile.
- **Solution finder**, after Mecanocaucho's "help us identify the product": "where?" picks the door, and "what kind of noise?" decides whether to suggest the noise-type guide.
- **"How we work" feature cards** (Merford "Key features"): survey, engineering, clean installation, verification.
- **dB explainer slider**, after Wakefield's "10 dB ≈ 50 %" explanation. It is labelled as general acoustics knowledge, not a performance promise.
- **FAQ:** an accordion on the lobby (general questions) and on each door page (door-specific), both with schema.org `FAQPage`. FAQs are content data (`packages/content/src/faqs.ts`) and editable in the CMS (Doors → SSS; Site settings → SSS).
- **"Diğer çözümlerimiz"** on each door page shows **labels only**. Teasers would expose one audience to another door's technical copy (ADR-0006, enforced by an e2e test).

## Not adopted (yet), because they need real client material
Each of these would mean inventing content:
- Case studies and project galleries
- Client logos
- Downloadable brochures, datasheets, CAD and BIM files
- Videos
- Webinars and training
- Rep locator
- Online selection calculators

The building blocks exist (blog/media in the CMS), so these become content tasks once the client supplies the material.

## Consequences
- New CMS fields: `doors.faqs` and `site-settings.faqs`, migration `20261201_115958_faqs`.
- New schema `faqItemSchema` (in `door.ts`), plus `siteConfig.faqs`.
- Every new block follows CLAUDE.md rule 11. It has been checked at 320 px (no overflow) and at 1600 px, and the responsive e2e spec covers all pages.
