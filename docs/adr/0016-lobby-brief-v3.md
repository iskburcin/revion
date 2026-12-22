# ADR-0016 — Lobby and site shell after brief v3 (module M1)

- Status: accepted (2026-12-10); superseded by [ADR-0022](0022-home-page.md) (2026-12-20): the lobby became the ZARF home page.
- Partly supersedes: the lobby sections of [ADR-0008](0008-wide-layout-and-lobby-sections.md). The wide layout stays.
- Context: brief v3 §4 (home page blocks), §12a (mobile, accessibility, EN) and 13-B (home page rework). The site shell (header, footer, mobile menu, sticky bottom buttons) belongs to the lobby module. Other modules build the pages the shell links to: building types (`/yapi-tipleri/`), knowledge centre (`/bilgi-merkezi/`), trust pages (G1).

## Decision

### Site shell
- **Top menu (§4.1):** "Çözümler" dropdown (five doors) · Yapı tipine göre · Nasıl çalışıyoruz · Bilgi Merkezi · İletişim · language · "Ücretsiz ön analiz" (`/on-analiz`). The full menu shows from `lg` (1024 px). Below that, a drawer opens with the main button first, then the five doors, then the menu.
- **"Hizmet bölgeleri" is a footer link** to the lobby section `#hizmet-bolgeleri`, so the mobile menu stays short (client question S38, default). "Rehber" (blog) also moves to the footer.
- **One route table:** `apps/web/src/lib/site-links.ts` holds every route the shell links to (`ROUTES`) and the knowledge-centre anchors (`KNOWLEDGE_SLUGS`). If a page does not exist yet, its entry points somewhere else:
  - "Nasıl çalışıyoruz" → lobby section `#nasil-calisiriz`;
  - "Biz kimiz" → `null`, so the link is hidden.
  When G1 builds those pages, we change one constant.
- **Sticky bottom bar below `lg` (§12a):** "Ücretsiz ön analiz" + WhatsApp.
  - It keeps clear of the iPhone home bar (`env(safe-area-inset-*)`). A spacer of the same height keeps the footer readable.
  - On form pages (`/on-analiz`, `*/kesif`) only WhatsApp stays, so the bar does not repeat or cover the form buttons.
  - From `lg` the header button and the floating WhatsApp button take over.
- **EN flag (§12a):** `NEXT_PUBLIC_SHOW_EN` (build time, default off).
  - While it is off, the language switcher only offers Turkish, and the switcher is hidden while it would have a single entry.
  - If a visitor lands on an EN page, the switcher appears so they can return to Turkish.
  - EN pages are still built.

### Lobby (`apps/web/src/app/[locale]/page.tsx`)
1. **Hero (§4.2):**
   - The eyebrow, headline and subtitle use the brief's exact text.
   - The old slogan becomes the second line (S35 default).
   - Trust strip: shown as the brief writes it. It is marked `TODO(client S12–S13)` until the client confirms the claims.
   - Buttons: "Ücretsiz ön analiz" is the main action, "WhatsApp'tan yazın" the second. Under them, the "Yükümlülük yok" note.
2. **Signature image (§4.3 + 4.3a):** one drawing covers both blocks.
   - Our own SVG: a building section with three animated sound paths (airborne, impact, structural vibration).
   - Each path links to its door and scenario.
   - It is labelled "Örnek şema". The animation stops when the visitor has turned on "reduce motion" (`prefers-reduced-motion`).
   - The numbered list under the drawing is the version for small screens and screen readers.
   - The old five-hotspot building map is removed: the door cards right below do that job.
3. **Door cards (§4.4, 13-B):** icon, name and the door's one-line problem sentence (the "Ana soru" from brief §5). The sentences live in `lobby.doors.*` until the door data has its own field (solutions module).
4. **"Doğru çözümü bulun" (§4.5):** three questions using `DOOR_IDS`, `NOISE_TYPES` and `BUILDING_TYPES`.
   - The result card links to the door with `?senaryo=&ses=&yapi=` (schema ids).
   - "Emin değilim" / "Bilmiyorum" are dropped from the link and show a help link to the knowledge centre.
   - `senaryo` is only set where it is certain: home + impact → `footsteps`, home + airborne → `neighbour-wall`.
   - A click on the result is logged (`web/lobby/finder`, no personal data).
5. **How we work (§4.6):** four numbered steps. The second step is "Katman kurgusu ve hesap".
6. **Decibel box (§4.7 + S36):** the slider (0–30 dB with percentages) is replaced by a static "≈10 dB ≈ about half as loud (mid frequencies)" box. The slider extrapolated figures the brief does not give. A "Desibel nedir?" link goes to the knowledge centre and becomes the shared `<Term>` popover once that exists.
7. **Team strip (§4.8):** the brief §1 team sentence, word for word. The "Biz kimiz" link appears once the page exists.
8. **Knowledge-centre cards (§4.9):** four questions linking to `/bilgi-merkezi/#<slug>`.
9. **Service areas (§4.10):** the brief's text. The out-of-region line uses the §8b rule ("bedel baştan açıklanır"). `TODO(client S21–S22)`.
10. **FAQ (§4.11):** six §7.3 questions with their Turkish answers word for word (`generalFaqs`, still editable in the CMS under Site settings → SSS), plus "Tüm soruları gör".

## Consequences
- **Pages linked before they exist:** the menu links `/yapi-tipleri/` and `/bilgi-merkezi/` before those pages exist. The merge order (building types and knowledge centre before the lobby) makes them live. Until then they return 404.
- **Shared knowledge-centre slugs:** `kutle-yay-kutle`, `yuzer-doseme-nedir`, `havadan-ses-darbe-sesi-farki`, `hafif-celik-ses-yalitimi`, `desibel-nedir`, `hangi-bilgileri-gondermeliyim`. Changing one means changing `KNOWLEDGE_SLUGS` too.
- **Building-type anchor:** "Yapınız için özet" links `/yapi-tipleri/#<BuildingType id>`. The building-types module either uses those ids as anchors or tells the lobby its page slugs.
- **Hero subtitle:** `siteConfig.heroSubtitle` now holds the brief's subtitle (CMS seed included). The headline is a lobby message, because `SiteConfig` has no field for it and adding one needs a CMS migration (admin module).
- **Tests:**
  - Vitest covers the finder, the link builders, the EN flag, the header/drawer and the bottom bar.
  - Playwright covers the hero, the menu, the sound-path and finder links, the hidden EN, the bottom bar (mobile only, never over the footer or the stepper) and overflow at 320/375/768/1024/1440.
