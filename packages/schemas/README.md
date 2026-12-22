# @zarf/schemas

Single source of truth for **content shapes** and **validation rules** (Zod 4).
Used by the web app today and by the Payload CMS / API in phase 2.

| Module | What it defines |
|---|---|
| `i18n.ts` | `LOCALES` (`tr` default, `en`), `LocalizedString`, `localize()` |
| `door.ts` | The three service doors (`DOOR_IDS`, ADR-0021) with `scope`, the retired ids (`LEGACY_DOOR_MAP`, `resolveDoorId()`) and the content every service page needs (ADR-0017, ADR-0025): scenarios (`problems`), `cause`, `approach`, building-type `variants`, solutions with detail and "?" `terms`, promise box, FAQ with `knowledgeSlug` |
| `service-page.ts` | `servicePagesSchema`: the page-specific data of the three service pages (equipment schedule, sound kinds, venues…), one shape per door (ADR-0025) |
| `technical-system.ts` | `SYSTEM_IDS`, `DRAWING_IDS`, `drawingSchema` (alt text + numbered parts) and `technicalSystemSchema` for `/teknik-sistemler` (ADR-0025) |
| `work-process.ts` | `workProcessSchema`: the seven steps in fixed order and the measurement approach (preliminary vs accredited), ADR-0025 |
| `door-query.ts` | URL contract door page → form: `?senaryo=` / `?yapi=` / `?ses=` (`DOOR_QUERY`, `parseDoorQuery`, `doorFormHref`); unknown values are dropped |
| `blog.ts` | Knowledge-centre article (`BlogPost`, the CMS `blog-posts` shape): front matter, optional `seo`, Markdown body |
| `site.ts` | Company identity (activity line, tax office, optional 10-digit VKN — TCKN rejected for KVKK — and domain), slogan placements (`sloganAllowed()`), contact, map location, social links (https only) |
| `content-flags.ts` | Owner-switched flags: payment badges, instalments, verified accredited partner; `readContentFlags()` accessor, all off by default (ADR-0021) |
| `legal-page.ts` | Corporate/legal pages: 9 slugs, version, effective date, Markdown body, `draft`/`lawyer-approved` (approval needs a date and no `TODO(hukuk)`) |
| `case-scenario.ts` | Case cards problem → application → result; `illustrative` vs `real` (real needs recorded permission) |
| `form-definition.ts` | Data-driven stepper forms: steps, fields (`choice`, `text`, `textarea`, `number`, `email`, `tel`, `files`, `consent`), inline guides, `pii` flag |
| `taxonomy.ts` | Shared vocabulary: `BUILDING_TYPES`, `NOISE_TYPES` (ADR-0013) |
| `building-type-page.ts` | Building-type page content (brief §6): problem → solution direction → watch-outs → measurement, matrix summary, SEO; `KnownBuildingType` (ADR-0014) |
| `knowledge.ts` | Knowledge-centre topics (`KnowledgeTopic`: old question slug → article section or FAQ entry), FAQ entries (`SiteFaq`), "?" glossary terms (`GlossaryTerm`, one sentence ≤ 25 words), heading anchors (`articleAnchors()`), `knowledgeIntegrityIssues()` (ADR-0015, ADR-0026) |
| `lead.ts` | `buildStepSchema()` / `buildLeadAnswersSchema()` turn a form definition into a Zod schema; conditional fields (`showIf`, `isFieldVisible()`) are validated only while visible and dropped when hidden (ADR-0018); dependent options (`when`, `isOptionVisible()`, `visibleOptions()`, `pruneHiddenOptions()`) are pruned before validation (ADR-0023); `leadSubmissionSchema` envelope with honeypot |
| `pre-analysis.ts` | Shared pre-assessment form contract (ADR-0018/0023): field ids, `SPACE_TYPES`, `SYMPTOMS`, `ScenarioAnswers`, `preAnalysisPrefill(selection, scenarios)` |
| `lead-summary.ts` | `summarizeLeadAnswers()`: non-PII answer summary for the result screen and the WhatsApp hand-off (ADR-0023) |

## Principles
- **DRY:** the form definition is written once; UI and server validation are both derived from it.
- **i18n-ready errors:** validation messages are translation keys (`VALIDATION.*`), translated by the UI.
- **KVKK:** fields carry a `pii` flag. Drafts skip PII fields on shared origins; logs redact them.

## Tests
`pnpm --filter @zarf/schemas test`
