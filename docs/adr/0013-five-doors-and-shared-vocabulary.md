# ADR-0013 — Five doors and a shared vocabulary (brief v3, phase 0)

- Status: accepted (2026-12-10)
- Supersedes: the door list in ADR-0006 (the lobby-door pattern itself is unchanged).
- Context: client brief v3 (`docs/Revion Web Sitesi Brief’i v2 (Bilgi Merkezi ve Yapı Tipleri).docx`) builds the site on two axes:
  - customer type: five doors;
  - building type: six structural systems plus "I don't know".
  Several modules (lobby, door pages, building-type pages, knowledge centre, pre-analysis form, CMS) are developed in parallel sessions. They need the same keys from day one.

## Decision
- **Five doors.** `DOOR_IDS = homeowners, mechanical, projects, engineering, commercial`.
  - Ids are stable data keys, so the existing data, forms and leads keep working.
  - `engineering` is now the *Stüdyo & Sinema* door.
  - The industrial scenarios move to *Mekanik & Endüstriyel*.
  - `commercial` (*Ticari & Büyük Mekânlar*) is new.

  | id | slug | label |
  |---|---|---|
  | `homeowners` | `ev-konut` | Ev & Konut |
  | `mechanical` | `mekanik-endustriyel` | Mekanik & Endüstriyel |
  | `projects` | `insaat-projeler` | İnşaat Aşaması & Projeler |
  | `engineering` | `studyo-sinema` | Stüdyo & Sinema |
  | `commercial` | `ticari-mekanlar` | Ticari & Büyük Mekânlar |

  The slugs changed (the old ones contained "mühendislik", which the brief's team-language rule forbids). The site is not launched yet, so there are no redirects.
- **Shared vocabulary** in `@revion/schemas/taxonomy`:
  - `BUILDING_TYPES`: `concrete`, `light-steel`, `steel-frame`, `timber-clt`, `masonry-aac`, `prefab-panel`, `unknown`.
  - `NOISE_TYPES`: `airborne`, `impact`, `machine`, `unsure`.
  - `knownBuildingType()` maps "don't know" to no value.
  - Labels and the "Bilmiyorum" hint live in `@revion/content/taxonomy` (content is data).
- **CMS:** migration `20261210_193635_five_doors` adds `commercial` to the 11 door / upload-policy enums. Its `down()` refuses to run while commercial data exists, so a rollback cannot fail on a type cast halfway.
- **Interim:**
  - The commercial door gets its own form (`commercial-v1`) and upload policy until the shared pre-analysis form (brief §8) replaces the door forms.
  - Every "Ücretsiz ön analiz" button opens `/on-analiz`, which asks "Sorun nerede?" and links to the door form. The pre-analysis module takes the URL over later.

## Consequences
- The modules own their own content files; the plan and file-ownership table are in the owner's private plan. Changing a key in the shared vocabulary is a small separate commit and needs a CMS migration.
- Renaming `engineering` → `studio` is possible later, but only together with a CMS enum rename migration and the form and lead data. It is not worth doing now.
