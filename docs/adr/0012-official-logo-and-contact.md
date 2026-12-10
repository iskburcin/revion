# ADR-0012 — Official logo and real contact details

- Status: accepted (2026-12-10)
- Context: the client sent the official logo (red vibration pulse + navy "REVION") and real contact details.

## Decision
- The logo is rebuilt as SVG + text (`apps/web/src/components/brand/logo.tsx`, admin `components/admin/Brand.tsx`); the original PNG is kept at `apps/web/public/brand/revion-logo-original.png` (also the schema.org logo).
  - Colours sampled from the original: pulse `#f8395b`, navy `#0c1830` (tokens `--color-brand-pulse`, `--color-brand-navy`). The pulse stays red in both themes; the wordmark follows the text colour so it is readable in dark mode.
  - Wordmark font: Anton (self-hosted: `next/font` on the site, `@fontsource/anton` in the admin).
  - The word is written as literal capitals: CSS `uppercase` with `lang="tr"` renders "REVİON".
  - Favicon / app icons / OG image use the pulse on navy.
- The site's amber accent palette (client decision, ADR-0006) is unchanged; only the logo carries the red.
- Contact: phone and WhatsApp +90 542 456 54 82, address in Karacabey / Bursa, Instagram `@revion.yapiakustigi`, YouTube `@revion.akustik`, WhatsApp catalogue link.
- `contact.email` and `location.lat/lng` are now **optional** (schema, CMS, migration `20261210_191257_optional_contact`): without them the e-mail line is hidden and directions use the address query, instead of showing invented values.

## Open (client)
- E-mail address, exact map pin, legal company name, working hours confirmation.
