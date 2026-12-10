# ADR-0006: Lobby with four doors

- Status: **accepted** (2026-11-30; client decision). **Door list superseded by [ADR-0013](0013-five-doors-and-shared-vocabulary.md)** (five doors, brief v3). It answers question 0.1 of the private client questionnaire (`docs/private/questions/`).

## Context
The client first described two segmentations: by audience, and by problem area. "Building mechanical" (pumps, tanks, generators, chillers) had no natural home among three doors. On 2026-11-30 the client chose four doors and supplied their names and copy.

## Decision
The lobby shows four doors, in this order (`DOOR_IDS` in `@revion/schemas`):

| Key | Slug | Label (TR) | Covers |
|---|---|---|---|
| `homeowners` | `ev-sahipleri` | Ev & Konut Yalıtımı | Party walls, impact/voice noise from above, under-floor/parquet solutions |
| `mechanical` | `mekanik-tesisat` | Mekanik & Tesisat Daireleri | Booster pumps, water tanks, generators, chillers, piping: noise and structural vibration |
| `projects` | `proje-cozumleri` | İnşaat Aşamasındaki Yapılar & Projeler | Buildings under construction: concrete vs light/heavy steel build-ups, installation, design/consulting |
| `engineering` | `ileri-muhendislik` | Stüdyo & Endüstriyel Alanlar | Room-in-room, floating floors, seismic/elastomeric mounts, industrial vibration/noise |

- Each door has its own form (`homeowners-v1`, `mechanical-v1`, `projects-v1`, `engineering-v1`) and upload policy.
- **Brand line:**
  - Slogan: "Lüks görünen değil, duyulmayandır."
  - A subtitle sits under it.
  - A small-print disclaimer at the bottom says there is no "zero noise" promise.
  - All three are editable in CMS → Site settings → Marka.
- **Colour:** one warm amber/copper accent (`--accent`) for every door stripe and accent, and for the floating WhatsApp button. Per-door colours were dropped at the client's request.
- **Data, not code:** doors, copy and forms stay data (`packages/content`, later the CMS), so further changes are content edits.

## Consequences
- **Generator and building-plant content** moved from the Studio & Industrial door to the Mechanical door; the engineering form lost those options.
- **Migration:** adding the `mechanical` enum value needs migration `20261130_080549_four_doors_site_settings`. In local dev, Payload's schema push applies it, and the dev server may need a restart after enum changes.
- **Lobby grid:** 1 column on phones, 2 from `sm`, 4 from `xl` (CLAUDE.md rule 11).
