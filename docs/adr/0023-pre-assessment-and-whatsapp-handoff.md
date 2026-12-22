# ADR-0023 — Pre-assessment form (brief §6.6) and WhatsApp hand-off

- Status: accepted (2026-12-20)
- Builds on: ADR-0018 (shared pre-analysis form), ADR-0003 (KVKK data residency), ADR-0005 (offline drafts), ADR-0011 (visual form builder), ADR-0021 (three doors).
- Sources: ZARF brief §6.6, brand doc `docs/brand/zarf-akustik.md` §5.7, plan module Z5, developer question D1.

## Context
- The brief asks for a short, staged request ("Ön değerlendirme"):
  1. project type, space or facility type, source of the problem;
  2. a symptom list: booster pump, pump or machine vibration · neighbours' voices and TV · impact noise from upstairs · pipe and services noise · echo, ringing or bass music · other;
  3. name, phone, city/district, approximate area (optional), short description, photo or video.
- After the form, the site shows a pre-information summary of the answers and lets the visitor continue on WhatsApp. The summary must never read as a binding diagnosis, quote or guarantee.
- The ADR-0018 form (v2) still asked for the building type, one-tap diagnosis questions, the preferred channel and urgency. Its steps did not match the brief.
- **D1:** phase 1 is a static export with no server. Queued leads stay in the visitor's browser, so they never reach the owner.

## Decision
- **Form v3, same factory, same ids.** `preAnalysisForm()` builds `mechanical-v1`, `building-v1` and `commercial-v1` at `version: 3`. v2 drafts are discarded on load, as before.
  1. **Proje.**
     - Project type is the door: picked on `/on-analiz`, fixed on `/<door>/kesif`. It is always shown above the stepper, and only `/on-analiz` lets the visitor change it.
     - `spaceType` uses a shared list (`SPACE_TYPES`).
     - `noiseType`, the source, reuses the shared noise keys, worded as a source.
  2. **Belirti.** `symptom` is a multi-choice with the brief's list 1:1, plus "Emin değilim", which excludes the other options.
  3. **İletişim.**
     - Required: `fullName`, `phone`, `city` and `kvkkConsent`.
     - Optional: `email` (always shown), `area` (m²), `description` (pii) and `attachments` (pii, the door's upload policy).
     - Removed: `buildingType`, the diagnosis questions, `channel`, `urgency` and `company`.
- **Dependent options: `when` on a choice option.**
  - `{ field, in[] }` names an earlier, unconditional choice field, in the same or an earlier step, and some of its values. `formDefinitionSchema` checks this.
  - A required choice needs at least one unconditional option.
  - While the controlling field is unanswered, every option is offered.
  - `pruneHiddenOptions()` drops values whose option is no longer offered. It runs in the stepper on every change and on pre-fill, and in `buildLeadAnswersSchema()`. So the browser and the CMS store the same answers.
  - Pruning runs before validation (`z.preprocess`). A required choice therefore fails when its only value was not offered; it is never silently emptied.
  - A submission without the controlling answer is offered every option, in the browser and on the server alike. This is intended.
  - A single step's schema cannot see earlier steps, so it leaves those values to the whole-form check.
- **Pre-fill.**
  - `preAnalysisPrefill(selection, scenarioAnswers)` maps a door scenario (`?senaryo=`) to stage 1–2 answers. The map is content data (`scenarioAnswers` in `@zarf/content`).
  - `?ses=` then overrides the source.
  - `?yapi=` is still parsed for door pages, but the form no longer asks for it.
- **Result screen** (`PreAssessmentResult`, rendered through `LeadStepper.renderResult`):
  - the reference;
  - the status: in phase 1, that the request has not reached ZARF yet; with the API on, that it was received;
  - the answer summary;
  - one non-binding note for the chosen source (`preAssessmentNotes`, content data);
  - the disclaimer: "bu bir ön değerlendirmedir; bağlayıcı teşhis, teklif veya garanti değildir";
  - the related knowledge question.
- **Answer summary.** `summarizeLeadAnswers(form, answers, locale)` in `@zarf/schemas` is data-driven. It includes choice labels, numbers with their unit and short non-PII text (city/district). It never includes `pii` fields, free text, files, consent or options that were not offered.
- **WhatsApp hand-off (D1).**
  - The link is `wa.me/<siteConfig.contact.whatsapp>?text=…`. The text is a greeting, the reference, the project type and one line per summary item. If files were added, a line says they can be sent in the chat.
  - No name, phone, e-mail, description or files are in the text.
  - The visitor opens WhatsApp themselves (`target=_blank`, `rel=noopener noreferrer`) and sees the text before sending it.
  - It is offered in both modes: the primary action in phase 1, a secondary one when `NEXT_PUBLIC_API_URL` is set. The API submission is unchanged.
- **KVKK.**
  - The required checkbox is an acknowledgement of the KVKK Aydınlatma Metni, linked to `/kvkk`: "okudum ve anladım; bilgilerimin ön değerlendirme talebimin yanıtlanması için işleneceğini biliyorum".
    - It is not a bundled "açık rıza". Answering a request the visitor started has its own legal basis (KVKK art. 5/2-c), and the Board's guidance treats consent made a precondition of the service as invalid (security review).
    - The lawyer reviewing the legal pages (Z7) confirms the wording.
  - Under the WhatsApp button, a note says three things:
    - the text leaves out the name, phone, e-mail and description;
    - WhatsApp shows ZARF the visitor's phone number and profile name;
    - messages are processed on Meta's infrastructure abroad, under its own terms.
  - A `tel:` link offers a call instead.
  - The city/district text goes into the message because the visitor sends it themselves. Control, zero-width and bidi characters are stripped from every value.
  - Logs carry only the door, the status and a line count.
  - The drafts policy is unchanged (ADR-0005).
- **CMS.**
  - The visual builder cannot store conditions yet (TODO(M6), as for `showIf`). `withContentConditions()` now also copies option `when` from the content form with the same id and version, matching fields by id and options by value.
    - A condition is copied only if its controlling field still comes earlier.
    - The result is re-validated with `formDefinitionSchema`. If it fails, intake uses the stored definition.
  - The seed warns when a locked form is older than the content form, because such a form makes every lead answer 409.
  - No migration is needed. `answers` is a JSON column, and the seed rewrites unlocked form definitions to v3.
  - `scripts/smoke-api.mjs` posts a v3 lead. `apps/cms/test/smoke-script.test.ts` parses arrays and numbers from it.
- **Mobile.**
  - Step actions are sticky at the bottom of the viewport: above the site's mobile action bar (`--mobile-action-bar-h`, falling back to `4.5rem + safe-area`) below `lg`, and at `bottom: 0` from `lg` up.
  - Buttons stack below 400 px, with a minimum height of 44 px.
  - The consent label and the KVKK link are 44 px targets.
  - The WhatsApp button is full width on phones.

## Consequences
- Leads from v2 keep their old answer keys. New leads use the v3 keys (`spaceType`, `noiseType`, `symptom`, `area`). The owner's admin views read `answers` as JSON, so nothing breaks.
- A form definition locked in the CMS stays at v2. The website posts v3, so the API answers `409 form_outdated`.
  - The admin cannot fix this today: "Yeni sürüm olarak kopyala" creates a new form key such as `building-v4`.
  - In dev, run `pnpm infra:reset` and then `pnpm seed`.
  - Before production, the seed needs to archive the locked document (for example `building-v1@v2`, inactive; leads keep their relation) and create v3 under the content id. The content id and the builder's formKey/version scheme have diverged; this is an open item for M6.
- The `company` column stays empty for v3 leads; v2 leads keep it.
- In phase 1, the request reaches the owner only if the visitor presses the WhatsApp button. That is stated on the result screen. The outbox copy stays local, as before.
- WhatsApp (Meta) is outside Turkish infrastructure. The site never sends data there itself: the visitor sends a message they can see, and it carries no contact data beyond their own WhatsApp account. The KVKK text (Z7, lawyer review) should mention WhatsApp as a channel the visitor may choose.
- The builder still offers every symptom in the CMS preview until M6 adds condition settings.
- Z3's mobile action bar can set `--mobile-action-bar-h` (for example `0px` if it hides on form pages). Without it, the fallback keeps the actions clear of the bar.

## Verification (2026-12-22)
- Reviews:
  - security: 3 MED and 5 LOW findings. The MED ones and the text-sanitising LOW are fixed: acknowledgement-style consent, WhatsApp/Meta notice with a call alternative, pruning before validation, and control/bidi stripping.
  - backend/dba: 2 HIGH and 1 MED. Fixed: pruning before validation, the seed warning and overlay re-validation. Open: seed archiving before production.
  - tester: a unit test for the WhatsApp text was added; the class-name assertion was dropped in favour of e2e.
- Checks passed: lint, typecheck, `pnpm test` (420 tests), `build:web` with basePath `/zarf-akustik`, and Playwright (130 passed on desktop and mobile, covering the tr/en happy paths, the WhatsApp text, prefill and 320–1440 px).
