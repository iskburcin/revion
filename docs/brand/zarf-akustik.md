# ZARF Akustik: brand and content rules

> Source: *ZARF Akustik: Comprehensive Brand, Website and Digital Experience Brief* (December 2026). The original document is in the owner's private folder. Every agent and module session reads this file before touching copy, design or legal/payment pages. When this file and older docs (Revion, brief v3) disagree, **this file wins**.

## 1. Identity
| | |
|---|---|
| Brand | **ZARF AKUSTİK** (in running text: "ZARF Akustik") |
| Former name | Revion / Revion Akustik. Not used anywhere user-facing from now on |
| Domain / e-mail | `www.zarfakustik.com` · `info@zarfakustik.com` |
| Phone / WhatsApp | +90 542 456 54 82 |
| Legal entity | Doğukan Işık — ZARF Akustik (sole proprietorship), Karacabey Tax Office |
| Address | Runguçpaşa Mah. Runguçpaşa Cad. No:29 Kat:1 Daire:1 Karacabey / BURSA |
| Activity line | **Mekanik ve Yapı Akustiği \| Ses ve Titreşim İzolasyonu Projelendirme ve Uygulama** (short: *Mekanik ve Yapı Akustiği Sistemleri*) |
| Slogan | **"Lüks görünen değil, duyulmayandır."** Brand communication only; never in technical content as a performance claim |
| Service area | Karacabey/Bursa base; on-site survey and installation across Bursa and the Marmara region; large industrial projects across Türkiye |

## 2. Positioning
ZARF **designs, specifies (technical specification + room schedule), coordinates and installs** systems for airborne sound, impact sound and structural vibration/resonance problems. It is **not** a material seller, not a report-only/signature office, and not a decorative-acoustics shop.
Approach: understand the problem and the transmission path → measure with accredited partners when needed → design a buildable system → project + specification + installation as one whole → evaluate against measurable, defensible criteria.

## 3. Language rules (enforced by tests and the ux-content agent)
- **Banned word: "Mühendislik"**, in any form, anywhere user-facing (copy, meta, alt text, author names, categories, admin labels shown to visitors).
- **Banned absolute claims:** "sesi tamamen keseriz", "gürültüyü yok ederiz", "%100 ses yalıtımı", "kesin sonuç garantisi", "her koşulda sıfır ses", and any guaranteed dB/performance figure.
- **Preferred phrasing:** "ses ve titreşim iletimini kontrol altına almaya yönelik çözümler", "kaynağa ve iletim yoluna göre tasarlanan izolasyon sistemleri", "ölçüm ve teknik değerlendirme esaslı uygulama", "hedeflenen akustik performansa yönelik sistem tasarımı".
- **Vocabulary:** hava doğuşlu ses, darbe sesi, yapısal titreşim ve rezonans, mekanik ekipman izolasyonu, boru/tesisat kaynaklı ses, akustik projelendirme, teknik şartname ve mahal listesi, sistem tasarımı ve saha uygulaması, ölçüm/analiz/performans değerlendirmesi.
- **Tone:** calm, refined, technical, confident, measured. No hard selling, fear marketing, competitor bashing or unverifiable superiority.
- **Accreditation:** ZARF is **not** accredited. "TÜRKAK" may be named only for a partner lab whose accreditation *for that measurement scope* has been verified, never as ZARF's own. Preliminary checks are never presented as accredited reports.
- **Materials:** explain the right use and limits of each material (e.g. acoustic foam controls in-room reflections; it is not a sound insulation system against a neighbour). Never bash a material or competitor wholesale.

## 4. Visual identity
- **Logo:** geometric, strong "ZARF". The **A has no crossbar** (a peak form). Below it, letter-spaced "AKUSTİK" with **thin horizontal rules on both sides**. Variants for light and dark backgrounds. Must stay legible at small sizes. Do not add symbols. The supplied renders are drafts; a vector master (SVG) must match the description above (A without a crossbar).
- **Implementation (Z1, [ADR-0020](../adr/0020-brand-system.md)):** the vector master is `packages/content/src/brand.ts`. The files are under `apps/web/public/brand/` (`zarf-akustik-light.svg` for light backgrounds, `zarf-akustik-dark.svg` for dark backgrounds, `zarf-akustik-icon.svg`). Colours: anthracite `#19191b`, paper `#f4f2ed`, night `#111113`, bordeaux `#8e1b2e` (light), crimson `#ec6f82` (dark). Type: Inter only, with its display optical size for headings.
- **Palette (starting point; final call by design):** deep anthracite/black, off-white paper, **bordeaux/crimson accent** (replaces the old amber/copper accent).
- **Design language:** architectural and industrial, minimal and refined, **Swiss grid**, strong typographic hierarchy, generous white space, visuals drawn from technical drawings and sections, real high-quality project photos. No gratuitous animation, no repeated card grids, one consistent design language across sections.
- **Mobile:** designed on its own, not a shrunken desktop. Optional sticky bar: "Ön Değerlendirme Talep Et" + "WhatsApp", which must not cover content.
- **Placeholders** are never presented as real project references.

## 5. Information architecture (target)
1. **Home / Hero:** "Ses ve titreşim problemlerine, kaynağından yapıya uzanan sistem çözümleri." + sub-copy (brief §6.1). CTAs: **"Projenizi Değerlendirelim"**, **"WhatsApp ile İletişime Geçin"**. Show the three service areas.
2. **Three service doors** (each with its own problem, approach, detail and visual story; not one template copied three times):
   1. **Mekanik ve Endüstriyel Akustik** (shown first / most prominent): hydrophore & pump rooms; generator, compressor and chiller; equipment vibration isolation; inertia bases & spring isolators; pipe/installation vibration (incl. **endüstriyel boru ceketleme**); acoustic enclosures & silencers; ventilation noise.
   2. **Yapı Akustiği ve Ses Yalıtımı:** airborne sound; wall & ceiling systems; impact sound; floating floors; light/heavy steel details; sound bridges; structural vibration paths.
   3. **Ticari ve Özel Mekân Akustiği:** restaurants/cafés/commercial; offices & meeting rooms; gyms; music studios; home cinema; reverberation control; room acoustics & box-in-box.
3. **Nasıl çalışıyoruz:** 7-step process diagram (brief §6.3).
4. **Teknik sistem anlatımları:** correct sections (mass-spring-mass, decoupled frame, mineral wool + barrier, floating floor, spring-isolated base, pipe hangers, enclosure ventilation/silencer, flanking).
5. **Teknik karşılaştırma:** common practice vs correct system design, without bashing.
6. **Örnek uygulama ve vaka analizleri:** case cards (problem → application → result), described as typical examples until real, permitted projects exist.
7. **Ön değerlendirme** (3 stages: project/space/source → symptom → contact + optional area, description, photo/video) → summary + WhatsApp hand-off. Never a binding diagnosis, quote or guarantee.
8. **Bilgi merkezi:** curated, **each article on its own crawlable URL** (not modal-only), linked to service pages. **SSS:** real customer questions, conditional answers.
9. **Corporate & legal:** Hakkımızda & Firma Künyesi · İletişim · Hizmet ve Ödeme Süreci · Mesafeli Hizmet Sözleşmesi · Ön Bilgilendirme Formu · İptal, İade ve Cayma Koşulları · KVKK Aydınlatma Metni · Gizlilik Politikası · Çerez Politikası.

## 6. Payments (PayTR / Paynkolay, "Linkle Ödeme")
- The site must be **ready for** virtual POS approval: the legal pages above, a real company page, and clear service/payment process copy.
- **Payment is by link** created by the business in the provider's panel after a quote is accepted. **The site never collects card data.**
- **Do not display** "256-bit SSL", card-brand logos, installment counts or "tüm kartlara taksit" until the provider contract confirms them. Show them behind a content flag that the owner switches on after approval.
- Legal texts follow current law and the real business process. They are **reviewed by a lawyer before go-live**; no unconditional, blanket statements on cancellation and withdrawal rights.

## 7. SEO
Unique page per service, own URL per article, correct H1–H3, titles and meta descriptions, descriptive alt text, internal links, fast mobile pages, structured data only where it fits, honest local SEO for Bursa/Karacabey/Marmara, **no cloned city pages**.
