# @revion/schemas

Single source of truth for **content shapes** and **validation rules** (Zod 4).
Used by the web app today and by the Payload CMS / API in phase 2.

| Module | What it defines |
|---|---|
| `i18n.ts` | `LOCALES` (`tr` default, `en`), `LocalizedString`, `localize()` |
| `door.ts` | The five lobby doors and the 7-block door page (ADR-0017): scenario cards (`problems`), cause + example drawing, `approach`, door × building-type `variants` with `resolveDoorText()` fallback, solution layers with detail and "?" `terms`, promise box, FAQ with `knowledgeSlug`, `showPackages` / `buildingMatrix` flags |
| `door-query.ts` | URL contract door page → form: `?senaryo=` / `?yapi=` / `?ses=` (`DOOR_QUERY`, `parseDoorQuery`, `doorFormHref`); unknown values are dropped |
| `blog.ts` | Blog post front-matter + body |
| `site.ts` | Company/contact info, map location, social links (https only) |
| `form-definition.ts` | Data-driven stepper forms: steps, fields (`choice`, `text`, `textarea`, `number`, `email`, `tel`, `files`, `consent`), inline guides, `pii` flag |
| `taxonomy.ts` | Shared vocabulary: `BUILDING_TYPES`, `NOISE_TYPES` (ADR-0013) |
| `building-type-page.ts` | Building-type page content (brief §6): problem → solution direction → watch-outs → measurement, matrix summary, SEO; `KnownBuildingType` (ADR-0014) |
| `knowledge.ts` | Bilgi Merkezi questions (`KnowledgeQuestion`), "?" glossary terms (`GlossaryTerm`, one sentence ≤ 25 words), `fullAnswer()`, `knowledgeIntegrityIssues()` (ADR-0015) |
| `lead.ts` | `buildStepSchema()` / `buildLeadAnswersSchema()` turn a form definition into a Zod schema; conditional fields (`showIf`, `isFieldVisible()`) are validated only while visible and dropped when hidden (ADR-0018); `leadSubmissionSchema` envelope with honeypot |
| `pre-analysis.ts` | Shared pre-analysis form contract (ADR-0018): field ids, contact channels (S27), urgency levels (S28), `preAnalysisPrefill()` from a door selection |

## Principles
- **DRY:** the form definition is written once; UI and server validation are both derived from it.
- **i18n-ready errors:** validation messages are translation keys (`VALIDATION.*`), translated by the UI.
- **KVKK:** fields carry a `pii` flag. Drafts skip PII fields on shared origins; logs redact them.

## Tests
`pnpm --filter @revion/schemas test`
