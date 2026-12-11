# ADR-0018 — Shared pre-analysis form (brief v3 §8, §8b, 13-D)

- Status: accepted (2026-12-11)
- Builds on: ADR-0002 (static export), ADR-0004 (file storage), ADR-0005 (offline drafts), ADR-0011 (visual form builder), ADR-0013 (shared vocabulary), ADR-0017 (door page → form query).
- Client input: `docs/private/questions/04-cevaplar-ve-kararlar.md` (S7, S18–S21, S24–S32, v1 Q42–46), all defaults confirmed on 2026-12-11.

## Context
- Each door had its own 5–6 step form with door-specific questions. Brief §8 asks for **one** 3-step form:
  1. space, noise type and building type, pre-filled from the door and the lobby;
  2. a short description, optional one-tap diagnosis questions, files, m² and floor;
  3. contact, preferred channel, urgency, city and KVKK consent.
- `/on-analiz` was a door picker, and door pages link to `/<door>/kesif?senaryo=&yapi=`.
- The site stays a static export: no server actions. Phase 1 queues leads in the browser outbox, and the CMS endpoint is used only when `NEXT_PUBLIC_API_URL` is set.
- The client wants no notifications or lead management yet (S24, v1 47–53).

## Decision
- **One form factory, five definitions.** `packages/content/src/forms/pre-analysis.ts` builds every door's form from `preAnalysisForm({ id, door, policyId, company })`.
  - Only the scenario options (the door's `problems`, the `?senaryo=` ids, plus "Başka bir durum") and the upload policy differ.
  - Business doors also ask for an optional company name.
  - Form ids are unchanged (`homeowners-v1` …), so `door.formId` and CMS form keys keep working. `version` goes to 2, which discards v1 drafts on load.
- **The door is the "mekân tipi".**
  - `/<door>/kesif` fixes the door.
  - `/on-analiz` shows a door picker first, unless `?kapi=<slug>` names the door; the choice is written back to `?kapi=`.
  - Both routes render the same client component (`PreAnalysisForm`), with the same server wrapper (`PreAnalysisSection`).
- **Pre-fill from the URL.**
  - `?senaryo=&yapi=&ses=` are validated by `parseDoorQuery`. `ses` is new: it is the lobby's §4.5 noise answer, and the door CTA now forwards it automatically.
  - `preAnalysisPrefill()` (`packages/schemas/src/pre-analysis.ts`) maps the selection onto the step-1 fields; `yapi=unknown` stays empty.
  - The pre-fill overrides a restored draft only for the fields in the URL.
- **Conditional fields in the schema, not the UI.**
  - `showIf: { field, equals }` on any field, pointing at an earlier choice field in the same step (the form schema checks this).
  - `buildStepSchema` / `buildLeadAnswersSchema` validate a conditional field only while it is visible, and drop its value when it is hidden, so the browser and the API agree.
  - First user: the e-mail field appears only when "E-posta" is the channel (S26), and stays optional.
- **Choice option values may contain `-`.** The shared vocabulary keys (`light-steel`) and scenario ids (`neighbour-wall`) are used as they are. Field ids stay identifiers. The CMS builder uses the same rule (`OPTION_VALUE_RE`).
- **Decided defaults**
  - Channels: Telefon · WhatsApp · E-posta (S27).
  - Urgency: Bu hafta · Bu ay · Acelem yok (S28).
  - Required fields: name, phone, city/district and KVKK consent only (S29).
- **Files (S30)**
  - Every door policy allows 10 files of 200 MB each, with video ≤ 120 s and audio ≤ 60 s (`maxDurationSeconds`).
  - The browser reads the duration through a `DurationProbe` port (`probeMediaDuration`: media metadata). When a duration cannot be read, the file is accepted.
  - The field shows "Ses kaydı ölçüm yerine geçmez" and the optional sound-meter tip (v1 Q42).
- **Confirmation on screen only** (S26): no automatic e-mail or SMS.
  - It says "Talebinizi inceliyor, size dönüyoruz." with no response-time promise (S7).
  - It lists what happens next and links WhatsApp and the "Ses ölçümü nasıl yapılır?" knowledge question.
- **Funnel (§8b, S18–S21)** on both routes:
  1. free online pre-analysis;
  2. paid on-site measurement and report, credited against the offer if the job goes ahead;
  3. written offer and installation;
  4. verification if needed.
  - No prices.
  - The note on travel costs outside Bursa is shown; how they are calculated is `TODO(client S21)`.
- **`LeadNotifier` port** (`apps/cms/src/services/lead-notifier.ts`). Only `LoggingLeadNotifier` is wired: it logs the reference and the door, never PII. `EmailLeadNotifier` stays in `adapters.ts` for M6.

## Consequences
- Door-specific questions from the v1 forms are gone: machine type, project stage, studio targets, venue type and similar. The scenario choice and the free description replace them.
  - Leads of v1 forms keep their answers; the CMS stores the definition version on every lead.
  - `preferredTime` remains a CMS column for old leads only.
- **Gap, TODO(M6).** The visual form builder has no setting for `showIf`, so the stored CMS copy of a form loses it.
  - The website renders the content-package definitions, which keep the condition.
  - Lead intake copies `showIf` back from the content form with the same id and version (`apps/cms/src/forms/content-conditions.ts`), so a hidden e-mail is dropped on the server too (security review, KVKK minimisation). A form edited in the panel to a new version has no condition until the builder supports it.
  - The form-builder golden test strips `showIf` until the builder supports it.
- Presign enforces the per-draft byte total (`maxTotalBytes`, `total_too_large`), since the client picks draft ids.
- **Before uploads go live (Türkiye server, devops):** the scan job buffers a whole object in memory, and ClamAV's default `StreamMaxLength`/`MaxFileSize` (~100 MB) would fail 200 MB videos. Stream into clamd INSTREAM, cap job concurrency and raise the clamd limits to ≥ 200M.
- The API does not check recording length yet. A phase-2 worker (ffprobe) can enforce `maxDurationSeconds` on the server.
- Up to 2 GB of files may be held in the browser per draft. On shared origins (GitHub Pages) files stay in memory only (ADR-0005), and nothing is uploaded in phase 1.
  - This supersedes the 50 MB / 150 MB browser limits in ADR-0004 and `docs/architecture/data-model.md`.
- Notifications arrive with M6, which swaps the adapter in `services/container.ts`.
