# ADR-0015 — Knowledge centre (Bilgi Merkezi) and the "?" glossary

- Status: accepted (2026-12-10); page, search and question data superseded by [ADR-0026](0026-knowledge-centre-articles-and-faq.md) (2026-12-22), the "?" glossary stays
- Context: brief v3 §7 (and §1, §10, 13-E) asks for a question-and-answer page at `/bilgi-merkezi/` with permanent anchors, search, category filters, an accordion, FAQPage data, and small "?" buttons next to technical terms across the site. The §7.3 answers are client-approved technical text: they must not be reworded, and no number or standard may change. Other modules (lobby, door pages, building types, form) link to the answers and reuse the "?" button.

## Decision

### Data (content is data)
- **Schemas** in `@revion/schemas/knowledge`:
  - `KnowledgeQuestion`: `slug`, `category`, `question`, `shortAnswer`, optional `details`, `related` (2–3 slugs), `updatedAt`.
    - The full answer is `shortAnswer + " " + details` (`fullAnswer()`).
    - `question` must end with "?" (question-sentence headings, brief §7.1/§10).
    - `shortAnswer` has at most two sentences.
  - `GlossaryTerm`: `id`, `term`, `definition` (one sentence, at most 25 words, enforced), `questionSlug`, `aliases` (per locale).
  - `knowledgeIntegrityIssues()`: unique slugs and term ids, no self or unknown related slugs, and every term target resolves. The static repository fails the build on any issue.
- **Content** in `@revion/content/knowledge`: `questions.ts` (35 questions), `glossary.ts` (16 terms), `categories.ts` (labels).
- **Port:** a separate `KnowledgeRepository` (`apps/web/src/lib/knowledge/repository.ts`) instead of growing `ContentRepository` (interface segregation, and no edits to a file other modules also change). Phase 2 adds a CMS adapter behind the same port.

### Verbatim rule
- The Turkish §7.3 text is copied **character for character** from the brief's .docx by a script.
- Each answer is split into "Kısa cevap" + "devamı" **only at a sentence boundary**:
  - the first sentence;
  - the first two when the answer opens with "Hayır." / "Evet." or a lead-in sentence (rezonans, alçıpan).
- **TODO(client S45):** confirm that splitting this way is allowed.
- A unit test hashes the Turkish text (question + short answer + details, in brief order). Any edit fails CI on purpose.
- The brief's 60–120 word guideline (S46) is not enforced: the text wins.
- All 35 questions go live together (S47 suggested default).
- **English** is a faithful translation. It stays hidden from the menu until parity (S48).

### Categories
The five §7.1 filters, plus a sixth one for "Süreç ve fiyat", which none of the five fits:

| id | label (tr) | §7.3 sub-headings |
|---|---|---|
| `basics` | Temel kavramlar | Temel kavramlar, Kütle ve ayrışma |
| `residential-impact` | Konut ve darbe sesi | Yüzer döşeme ve darbe sesi |
| `vibration` | Titreşim | Titreşim |
| `building-types` | Yapı tipleri | Yapı tipleri |
| `measurement` | Ölçüm ve standartlar | Ölçüm ve standartlar |
| `process` | Süreç ve fiyat | Süreç ve fiyat |

**TODO(client):** confirm the sixth filter. This is a new question; it has no S number yet.

### Page `/bilgi-merkezi/`
- Static export. All answers are in the HTML.
- Search runs in the browser over a normalised index. It ignores case and Turkish accents, needs every word to match, and ranks question matches first. No network request.
- Category filters are `aria-pressed` buttons. A live region announces the result count.
- WAI-ARIA accordion: `<h3><button aria-expanded>` plus a labelled region. Without a search, items are grouped under `<h2>` category headings.
- `#slug` anchors open their item (on first load, on `hashchange` from related links and permalinks, and when arriving from another page). The hash is read with `useSyncExternalStore`, so hydration stays consistent.
- Each answer shows, in order:
  - "Kısa cevap", then the rest of the answer;
  - "Son güncelleme" (one date per answer, S49 default);
  - a permalink;
  - "İlgili sorular";
  - "Sorunuz bu mu? Ücretsiz ön analiz" → `/on-analiz`.
- FAQPage JSON-LD carries all 35 questions with the full answer.

### `<Term>` and blog linking
- `TermPopover` (client) uses the disclosure pattern:
  - a `?` button with `aria-expanded`; the panel follows it in the DOM, so Tab reaches "Devamı →";
  - Esc closes the panel and returns focus to the button;
  - a tap/click outside or focus leaving the panel closes it;
  - the hit area is 44×44 px, with negative margins so the line height stays the same;
  - the panel is kept inside the viewport by setting `left`. A transform would still count as page overflow;
  - a panel that would open below the fold, or under the fixed WhatsApp button, is scrolled into view with a bottom scroll margin (found in the 320 px screenshot review).
- `Term` (server) resolves the term by id. An unknown id fails the build.
- Client components get resolved data from `resolveTerm(id, locale)` and render `TermPopover`.
- `createGlossaryLinker()` links the **first** occurrence of each term per document:
  - plain string matching (no regex built from content);
  - must start at a word boundary;
  - Turkish allows any suffix ("takozun"); English allows only "s"/"es".
- The blog Markdown renderer runs body text through the linker. Headings, links and emphasis are skipped.

### Slugs (final)
Lobby links: `#kutle-yay-kutle`, `#yuzer-doseme-nedir`, `#havadan-ses-darbe-sesi-farki`, `#hafif-celik-ses-yalitimi`.

| slug | category | question |
|---|---|---|
| `ses-yalitimi-ses-emilimi-farki` | basics | Ses yalıtımı ile ses emilimi (akustik düzenleme) aynı şey mi? |
| `havadan-ses-darbe-sesi-farki` | basics | Havadan gelen ses ile darbe sesi arasındaki fark nedir? |
| `desibel-nedir` | basics | Desibel (dB) nedir? 10 dB azalma ne demektir? |
| `ses-tamamen-kesilir-mi` | basics | Yalıtım yaptırırsam ses tamamen kesilir mi? |
| `kutle-yasasi` | basics | Kütle yasası nedir? |
| `kutle-yay-kutle` | basics | Kütle-yay-kütle nedir? |
| `ses-koprusu` | basics | Ses köprüsü nedir? |
| `rezonans-bosluk-rezonansi` | basics | Rezonans ve boşluk rezonansı nedir? |
| `dusuk-frekans-bas-sesler` | basics | Düşük frekanslı (bas) sesler neden daha zor yalıtılır? |
| `yanki-suresi` | basics | Yankı süresi nedir, ölçümde neden önemlidir? |
| `yuzer-doseme-nedir` | residential-impact | Yüzer döşeme nedir? |
| `sap-alti-yuzer-zemin` | residential-impact | Şap altı yüzer zemin nedir? |
| `yuzer-sap-yuzer-parke-farki` | residential-impact | Yüzer şap ile yüzer parke aynı şey mi? |
| `kenar-bandi` | residential-impact | Kenar bandı neden önemlidir? |
| `ayak-sesi-nasil-azaltilir` | residential-impact | Ayak sesi neden geçer, nasıl azaltılır? |
| `bosluga-mineral-yun` | residential-impact | Boşluğa mineral yün koymak neden önemli? |
| `cift-kat-alcipan` | residential-impact | Alçıpanı çift kat yapmak yeterli mi? |
| `kapi-pencere-havalandirma-zayif-halka` | residential-impact | Kapı, pencere ve havalandırma neden zayıf halkadır? |
| `yalitim-oda-yuksekligi-alani` | residential-impact | Yalıtım odanın yüksekliğini ve alanını azaltır mı? |
| `yapisal-titresim` | vibration | Yapısal titreşim nedir? |
| `takoz-nasil-calisir` | vibration | Takoz nasıl çalışır? |
| `elastomerik-yayli-takoz-farki` | vibration | Elastomerik takoz ile yaylı takoz arasındaki fark nedir? |
| `dogal-frekans` | vibration | Doğal frekans nedir? |
| `hafif-celik-ses-yalitimi` | building-types | Hafif çelik yapıda ses yalıtımı neden daha zordur? |
| `betonarme-ses-duyulur` | building-types | Betonarme yapıda neden hâlâ ses duyulur? |
| `gazbeton-tugla-farki` | building-types | Gazbeton ve tuğla arasında yalıtım farkı var mı? |
| `celik-karkas-ses-sorunu` | building-types | Ağır çelik karkas yapılarda sorun nerede çıkar? |
| `ses-olcumu-nasil-yapilir` | measurement | Ses ölçümü nasıl yapılır? |
| `rw-dntw-lntw-gostergeler` | measurement | Rw, DnT,w, L’nT,w gibi göstergeler nedir? |
| `akredite-olcum` | measurement | Akredite ölçüm nedir, ne zaman gerekir? |
| `olcum-cihazlari` | measurement | Ölçümde hangi cihazlar kullanılır? |
| `ses-yalitimi-yonetmeligi` | measurement | Binalarda ses yalıtımı için yönetmelik var mı? |
| `uygulama-suresi-tasinma` | process | Yalıtım uygulaması ne kadar sürer, evden taşınmam gerekir mi? |
| `fiyat-nasil-belirlenir` | process | Fiyat nasıl belirlenir? |
| `gonderilecek-bilgiler` | process | Hangi bilgileri ve fotoğrafı göndermem gerekir? |

Glossary term ids (for `<Term id>`): `desibel`, `kutle-yay-kutle`, `yuzer-doseme`, `yuzer-sap`, `ses-koprusu`, `darbe-sesi`, `havadan-gelen-ses`, `yapisal-titresim`, `takoz`, `dogal-frekans`, `yanki-suresi`, `ses-emilimi`, `rw`, `dntw`, `lntw`, `akredite-olcum`.

Glossary definitions are the matching §7.3 sentence, either verbatim or with only the connective "ise" dropped (TODO(client S45)). §7.2 lists "Ln,w", but §7.3 only defines L’nT,w, which is a different (field) quantity. So "Ln,w" is not mapped to it (TODO(client): supply a definition or drop the term).

## Consequences
- Slugs are public URLs. Renaming one later needs a redirect, or at least updated Lobby and door links.
- Phase 2 (Admin module): CMS collections `knowledge-questions` and `glossary-terms` with the same fields. Validation reuses the shared schemas, including the 25-word rule and the integrity check. A `PayloadKnowledgeRepository` adapter goes behind the port. Editors must not edit the §7.3 text without client approval: the checksum test only guards the seed data.
- The blog renderer depends on the glossary. A term spelling that appears very often gets only one "?" per post (first occurrence).

## Security review (2026-12-10)
No critical, high or medium findings:
- No markup is built from content.
- The linker uses `indexOf` (no ReDoS).
- The hash is used only after a known-slug check.
- JSON-LD goes through `serializeJsonLd`.

Low and info items were fixed:
- Labels split on `(` with no regex.
- Term labels and aliases have length limits; at most 10 aliases, none blank.
- The search input has `maxLength`.
- A test proves that unsafe slugs (`javascript:`, quotes, `#`, `../`) are rejected.

The phase-2 CMS adapter must parse with the same schemas.

## Testing note
`apps/web/playwright.config.ts` now reads `E2E_PORT` (default 4174). With `reuseExistingServer`, two worktrees that run e2e on the same port silently test each other's build. That is what turned the first M4 run red. Parallel module sessions should run `E2E_PORT=<free port> pnpm --filter @revion/web test:e2e`.
