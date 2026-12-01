# ADR-0011 — Visual form builder compiled to a locked JSON snapshot

- Status: accepted (2026-12-01)
- Context: editors had to edit stepper forms as raw JSON. The owner asked for a visual builder (steps, question types, contents, info boxes, blog links) and wanted to know how forms are stored. Design: `docs/private/developer/08-cms-content-model.md` §8.6 (DBA).

## Decision
- **Two representations, one source of truth for validation.**
  - *Builder rows* (what editors edit): `steps` array → `fields` blocks (`fdChoice`, `fdText`, `fdNumber`, `fdContact`, `fdFiles`, `fdConsent`) → choice `options`. Texts are localized; keys, settings and order are shared.
  - *Compiled snapshot* `definition` (jsonb, read-only) + `definitionHash` (sha256 of the key-sorted JSON) + `compileErrors`. Lead intake and the website keep reading `definition`, validated by `formDefinitionSchema` (`@revion/schemas`) — the only validator.
- **Compile on every save** (`afterChange`, inside the request transaction): re-read with `locale: 'all'`, run the pure `toFormDefinition`, write the snapshot with `payload.db.updateOne` (no hook recursion). An **active** form with issues throws a public 400 and the transaction rolls back; an inactive draft stores `compileErrors` for the status banner. A half-translated optional text is an issue — it is never silently filled from the fallback.
- **The canonical snapshot has no blog links**; `toFormDefinition(doc, { locale })` adds `blogSlug` only when the post is published in that language. A renamed or deleted post can never change a locked form.
- **Lock:** the first lead stamps `lockedAt` (`PayloadLeadStore.lockForm`). Then `steps`, `formKey`, `door`, `version` lose update access, the compile step rejects a hash change, and delete is refused. Changes go through `POST /api/form-definitions/:id/new-version` ("Yeni sürüm olarak kopyala") → next version in the same family, inactive, fresh row ids.
- Removing a `pii` flag stays owner-only; contact questions are always `pii`. Schema refinements added: unique step ids and option values, `min ≤ max`, email/tel ⇒ pii.
- **Migration `20261201_131328_form_builder`**: converts every JSON definition with `fromFormDefinition`, recompiles and requires equality with the original (minus blog links) or rolls back; backfills `lockedAt` from the first lead. `pnpm seed` uses the same path. Golden test: all phase-1 forms round-trip.
- Hook errors that editors must read use `userError()` (Payload `APIError`, public 400) instead of `Error` (shown as a generic 500).

## Storage (PostgreSQL)
| Table | Holds |
|---|---|
| `form_definitions` | form key, door, version, is_active, locked_at, **definition (jsonb snapshot)**, definition_hash, compile_errors |
| `fd_steps` / `fd_steps_locales` | step rows (key, order) / step title + description per language |
| `fd_choice`, `fd_text`, `fd_number`, `fd_contact`, `fd_files`, `fd_consent` (+ `_locales`) | one table per question type: `_parent_id`, `_path` (`steps.N.fields`), `_order`, key, required, pii, type settings, `guide_blog_id` → blog_posts; `_locales`: label, help, placeholder, guide title/body |
| `fd_choice_opts` / `_locales` | choice options (value, icon) / label + hint per language |
| `leads.form_definition_id` | which version a lead answered — that version is immutable |

## Consequences
- Rows are the editing model; the snapshot is the contract. Reports and old leads rely on keys and option values, which the lock freezes.
- Payload `versions` stay off for this collection (block tables would double); history = business versions (`-v1`, `-v2`) + the audit log.
