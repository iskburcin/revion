# ADR-0020: Brand system: logo vector master, palette, typography (module Z1)

- **Status:** accepted
- **Date:** 2026-12-20
- **Builds on:** ADR-0019 (rename, interim logo). Supersedes the visual parts of ADR-0009 (admin theme colours/fonts) and ADR-0012 (logo). Brand rules: [`docs/brand/zarf-akustik.md`](../brand/zarf-akustik.md) §4.

## Context
Z0 renamed the site and shipped an interim, stroked logo whose "AKUSTİK" was SVG text. Its look depended on the installed font. The palette still used the Revion amber/copper accent and the old logo colours. Type was Inter + Fraunces (a soft serif), plus Anton for the old wordmark.

The brief asks for:
- a geometric "ZARF" whose A has **no crossbar**;
- a letter-spaced "AKUSTİK" between thin rules;
- light and dark variants, legible at small sizes;
- anthracite, off-white and a **bordeaux** accent;
- a Swiss-grid, strongly hierarchical, architectural look.

The supplied drafts are raster files, and their A has a crossbar. The brief's wording wins over the drafts.

## Decision
1. **One vector master in code:** `packages/content/src/brand.ts`, exported as `@zarf/content/brand`. It holds:
   - `brandWordmark` (geometry), `brandIcon`, `brandColors`;
   - pure SVG builders (`wordmarkSvg`, `wordmarkMarkup`, `iconSvg`).

   The file has no dependencies and uses only erasable TypeScript, so a Node script can import it directly.
   - **"ZARF"**: filled outlines on a 142 × 62 grid, cap height 40, stem 8.
     - The A is a single outline: two legs and a flat peak, no counter, no crossbar.
     - The R bowl and the F arm share the 16–24 band.
   - **"AKUSTİK"**: monoline paths, letter-spaced and centred, with rules (stroke 1.6, still ≈ 1 px in the 36 px header) to the full width on both sides.
     - Cap height 10.4, about a quarter of "ZARF". At the 36 px header (320 px screens) that is still about 6 px, and the sub-line reads as a ruled band.
     - Drawn as paths, never `<text>`, so it renders the same without fonts.
     - The sub-line A repeats the peak form, and the İ keeps its dot.
   - **Icon**: the wordmark's Z in off-white on bordeaux, rounded square (maskable: full bleed, Z inside the 80 % safe zone). At 16 px the bars are 1.75 px.
2. **Generated, committed files.** `pnpm --filter @zarf/web brand:assets` (alias `og:image`) writes:
   - `public/brand/zarf-akustik-{light,dark,icon}.svg`;
   - `public/icon.svg` and `public/icon-maskable.svg`;
   - `public/og-image.svg`, and from it `og-image.png`, rendered with self-hosted Inter embedded as data URLs.

   `apps/web/test/brand-assets.test.ts` fails when a committed file drifts from the master. It also checks the logo rules: the A has no horizontal edge between its peak and its feet, the sub-line reads `AKUSTİK`, and the favicon bars stay ≥ 1.5 px.
3. **Palette (tokens in `apps/web/src/app/globals.css`)**

   | Token | Light | Dark |
   |---|---|---|
   | `--bg` | paper `#f4f2ed` | night `#111113` |
   | `--ink` | anthracite `#19191b` | `#f1eee7` |
   | `--accent` | bordeaux `#8e1b2e` | crimson `#ec6f82` |

   - A new `--border-strong` token gives form controls a ≥ 3:1 boundary (WCAG 1.4.11). `--border` stays for decorative dividers.
   - The focus ring uses the ink colour, so focus never looks like the bordeaux "selected" state. Text inputs keep the global `:focus-visible` outline.
   - Door tokens all point to the accent until Z2/Z3 cut the doors to three.
   - The sound-path colours are blue, the accent and teal, so that no path uses red twice.
   - `apps/web/test/palette.test.ts` computes WCAG contrast for every text token on every background (≥ 4.5:1), for `accent-ink` on `accent`, and for control and graphics tokens (≥ 3:1). It also checks that the tokens mirror `brandColors` and that the old amber and logo colours are gone.
4. **Typography: one family.** Inter only (variable, `opsz` + `wght`), self-hosted:
   - website: `next/font`, downloaded at build time;
   - admin: `@fontsource-variable/inter/opsz.css`.

   The optical-size axis gives large headings Inter's display cut. The `.font-display` utility adds weight 600 and −0.022em tracking, which gives a Swiss, grotesk hierarchy without a second family. Fraunces and Anton are removed, along with the CMS dependencies `@fontsource-variable/fraunces` and `@fontsource/anton`.
5. **Admin theme** (`apps/cms/src/app/(payload)/custom.scss`):
   - Payload's neutral scale (`--color-base-*`) is re-anchored on paper, anthracite and night.
   - Its accent scale (`--color-success-*`, used by Payload for primary buttons, focus and toggles) is re-anchored on bordeaux (600) and crimson (400).
   - The admin logo and nav icon use the same master.
   - The invitation e-mail button is bordeaux.
6. **Browser chrome:** `viewport.themeColor` is paper/night, and the manifest uses paper/anthracite from `brandColors`.

## Consequences
- Changing the logo means changing `brand.ts`, running `brand:assets` and committing the outputs. The drift test enforces it.
- `brandColors`, the CSS tokens and the admin scale are three copies of the same anchors, because CSS cannot import TypeScript. The palette test keeps them in step.
- The wordmark is our own construction from the brief, not the client's original artwork. If a vector original exists (open question Z-S2), compare it with this master and either replace the master or confirm it.
- Without italic font files, the browser synthesises italics such as the slogan. Z3 decides whether the slogan stays italic.
