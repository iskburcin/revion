# ADR-0021: Three service doors and the ZARF content model (module Z2)

- **Status:** accepted
- **Date:** 2026-12-20
- **Supersedes in part:** ADR-0006 and ADR-0013 (five doors). Brand rules: [`docs/brand/zarf-akustik.md`](../brand/zarf-akustik.md) §1, §3, §5, §6
- **Reviewed by:** dba, security agents

## Context
The ZARF Akustik brand brief replaces the five audience doors with **three service doors** (brand doc §5.2). It also needs company details for the corporate page and the virtual-POS application, flags for content that may appear only after a contract or a check (payment badges, instalments, an accredited partner lab), lawyer-reviewed legal pages, and case cards that never pass off an example as a client project.

Door ids are persisted in Postgres enums in 11 columns: doors, packages, service categories, blog post doors, project doors (each with version tables), form file policies, form definitions and leads.

## Decision
1. **Doors.** `DOOR_IDS = mechanical, building, commercial`, in that order. Mechanical & industrial is shown first.

   | Id | Slug | Label | Absorbs |
   |---|---|---|---|
   | `mechanical` | `mekanik-endustriyel` | Mekanik ve Endüstriyel Akustik | (unchanged id) |
   | `building` | `yapi-akustigi` | Yapı Akustiği ve Ses Yalıtımı | `homeowners`, `projects` |
   | `commercial` | `ticari-ozel-mekan` | Ticari ve Özel Mekân Akustiği | `engineering`, `commercial` |

   Each door gets a `scope` list (brand doc §5.2 sub-items). Up to 6 scenario cards are allowed, because the merged doors list more. `LEGACY_DOOR_MAP` / `resolveDoorId()` in `@zarf/schemas` record the mapping. `doorIdSchema` itself stays strict.
2. **Old URLs.** `ev-konut` and `insaat-projeler` → `/yapi-akustigi/`; `studyo-sinema` and `ticari-mekanlar` → `/ticari-ozel-mekan/`. The `/kesif/` form URLs move the same way. Static hosting has no 301, so the build renders a redirect page for each: `<meta http-equiv="refresh">` (hoisted into `<head>` by React, no inline script, CSP-safe), a canonical link to the new door, `noindex, follow`, and a visible link. Query strings are not carried over. The scenario ids people may have bookmarked (`footsteps`, `neighbour-wall`, `home-cinema`, …) still exist on the new doors. The mapping is content (`legacyDoorSlugs` in `@zarf/content`). The repository fails the build if an old slug points nowhere or collides with a live slug.
3. **Postgres enum strategy: recreate, do not accumulate.** The plan (Z-D2) suggested adding the new values and leaving the old ones unused. We chose to rebuild the enums instead, inside the migration `20261220_153750_z2_three_doors_legal_cases`:
   1. turn every door enum column into `text`;
   2. map the rows (`homeowners`/`projects` → `building`, `engineering` → `commercial`) and remove duplicates that the mapping creates in hasMany door tables;
   3. `doors.key` is unique, so the Ev & Konut row becomes `building` (slug `yapi-akustigi`) and the İnşaat and Stüdyo rows are deleted. Their copy was merged into the new doors, the seed rewrites door content, and their version history stays (parent set to null);
   4. recreate each enum with the three values and cast back.

   Why:
   - Payload derives its enum from the `select` options. Keeping old values in the DB but not in the config leaves permanent schema drift, so every later `migrate:create` would try to drop them.
   - Old values would stay writable through SQL.
   - This is what drizzle generates anyway; we only added the data step.

   Postgres DDL is transactional and Payload runs each migration in a transaction, so a failure changes nothing. `down` reverses the enums. It is lossy: `building` → `homeowners`, and the deleted door rows are not recreated. After `down`, the old app needs the old seed to bring back the 5-door content.

   Hardening from the dba review:
   - `SET LOCAL lock_timeout = '5s'` at the top of `up` and `down`, so a deploy that meets a long-held lock fails fast and can be retried instead of queueing every query (each `ALTER COLUMN TYPE` takes an ACCESS EXCLUSIVE lock, `leads` included; milliseconds at this size).
   - The `building` row is renamed from `homeowners`, or from `projects` if a database has no Ev & Konut row. `commercial` is renamed from `engineering` if it is missing. Only then are the remaining retired rows deleted, so every database keeps one row per door even without a seed.
   - The raw delete skips Payload's version clean-up, so the now parentless `_doors_v` rows are deleted. Their locales and arrays cascade. `_doors_v.version_slug` values that still name a retired slug are rewritten, so restoring an old version cannot bring back `ev-konut`.
   - **Lead audit.** Before the `leads.door` update, the migration writes one `audit_logs` row per remapped lead. The row has actor NULL, action `migration:z2-door-map:<old>-to-<new>`, entity `leads` and the lead id. There is no personal data, and the old door survives for analytics.
   - `down` refuses to run while a lawyer-approved legal page exists. Approved texts are contract evidence, so back up `legal_pages*`, `_legal_pages_v*` and `cases*` with `pg_dump` first.

   Verified on Postgres 16:
   - old schema plus sample rows → up → down → up;
   - a database with only `projects`/`engineering` door rows maps to building and commercial;
   - audit rows are written for remapped leads;
   - `down` is blocked by an approved legal page;
   - a fresh migrate plus seed, run twice;
   - `migrate:create` reports no drift.
4. **Forms and uploads.** Form ids are `mechanical-v1`, `building-v1` (new) and `commercial-v1`. Upload policies are `mechanical`, `building` and `commercial`. Building and commercial accept PDF and DWG. Old form-definition rows stay valid with their door mapped. Lead intake still takes the door from the stored form definition, never from the client. Old offline drafts keyed by retired form ids expire on their own.
5. **Company identity.** `SiteConfig` gains:
   - `activity` and `activityShort`;
   - `company` = `taxOffice`, plus `taxNumber` (10-digit VKN only, optional until the owner gives it; an 11-digit TCKN is rejected because the settings global is public and a TCKN is personal data under KVKK) and `domain` (optional until Z8);
   - `sloganPlacements` (`hero`, `footer`, `social`, `about`; default hero + footer) with `sloganAllowed()`.

   The domain e-mail stays `contact.email` (optional). The CMS Site settings global mirrors all of it (new "Firma künyesi" tab).
6. **Content flags.** `contentFlagsSchema`:
   - `payments.badgesEnabled` and `payments.installmentsEnabled` (both default false);
   - `trust.turkakPartner` (null, or lab name + accreditation no. + scope + `verifiedAt` + optional https URL).

   `readContentFlags()` is the read-only accessor, and the web reads it through `ContentRepository.getContentFlags()`. The first consumer is the footer `PaymentBadges` slot, which renders nothing while off. In the CMS the flags live on the Site settings "Bayraklar" tab. `toContentFlags()` names no partner unless the admin data is enabled *and* complete.

   The brand guard test fails if any source names TÜRKAK. The only exceptions are the flag schema and the neutral fact "akreditasyonu TÜRKAK verir" in the knowledge centre. The existing "TÜRKAK-accredited partner" sentences became "akredite ölçüm kuruluşları" (plan Ç1).
7. **Legal pages.** `legalPageSchema`: the 9 slugs of the site map, `kind` (corporate/legal), `version`, `effectiveDate`, Markdown `body`, `reviewStatus: draft | lawyer-approved`, and `order`. An approved text needs an effective date and no `TODO(hukuk)`.

   CMS collection `legal-pages`:
   - versions are kept without limit (`maxPerDoc: 0`). Distance-sales and KVKK records must show which text was in force at a given time;
   - the public reads approved texts only, and versions are editor-only;
   - only the owner may set "Avukat onaylı" (field access on create and update) or delete;
   - **approval is bound to the approved text** (`legalStatusAfterEdit`, security and dba review):
     - a non-owner's create always starts as draft;
     - any change to slug, kind, title, version, effective date or body of an approved page sends it back to draft, so unreviewed text never goes public as approved;
     - the owner keeps a page approved while editing only by publishing a new `version`, so every public text has its own version number;
     - system saves (seed, no user) count as non-owner;
   - the beforeChange check repeats the schema rules. Before approval it loads the page with `locale: 'all'` and rejects a `TODO(hukuk)` left in any locale, not only the one being saved;
   - the seed fills a legal page only if it does not exist yet. The admin owns it afterwards, so an editor's draft is never overwritten.

   All nine pages are seeded as drafts with a `TODO(hukuk)` placeholder. They are not rendered yet: Z7 does that.
8. **Case scenarios.** `caseScenarioSchema`: title, problem, application, result, door, `kind: illustrative | real`, optional image, and `permissionConfirmed`. A real case requires the permission. CMS collection `cases` adds a contact-data lint on publish. Three illustrative scenarios are seeded, written per plan Ç6: hydrophore/pump room, industrial pipe lagging and residential footsteps. They use "Tipik bir uygulamada…", with no client names, no figures, and no "85 dB" claim ("iş yeri gürültü maruziyet sınır değerlerinin sağlanmasına yönelik").

## Consequences
- Z3 can render the 3 doors (with `scope`), the case cards (`listCaseScenarios()`) and the slogan where `sloganAllowed()` says so.
- Z5 has three forms with a stable door and policy per form.
- Z7 has the legal page model, drafts and flags for the footer and badge area.
- Z4 still owns the per-door layout. The 7-block template is unchanged for now.
- After deploy, old door URLs keep working but drop their query string.
- Admin: door rows for the retired doors are gone. Run `pnpm seed` after `pnpm --filter @zarf/cms migrate` to fill the new door copy and scope.
- Later, when payment links or consent capture arrive, store the accepted `_legal_pages_v` id (or version plus a body hash) on the lead or payment link.
- Known low-priority follow-ups from the reviews:
  - the case lint catches phone and e-mail in the saved locale only, not client names or addresses;
  - `permissionConfirmed` has no date or evidence reference;
  - date-only `effectiveDate` is stored as timestamptz (render it in Europe/Istanbul);
  - `seedSettings` resets the content flags on a re-seed, so the seed is for first load only;
  - the presign endpoint still trusts the client's `policyId` (now nearly identical policies).
- English labels follow the Turkish ones. Whether EN ships is still open (Z-S9).
