# ADR-0028: Privacy and retention hardening (Z9)

- Status: accepted (legal wording still waits for the lawyer)
- Date: 2026-12-22
- Amends: ADR-0005 (outbox), ADR-0018, ADR-0023, ADR-0024

## Context
The Z9 security review compared what the legal texts promise with what the code does. The live site has no API, yet the privacy texts described server storage, encryption and file scanning. A submitted form also left a copy in the browser, even when the visitor had turned draft saving off, and the full legal review notes sat in this public repository.

## Decision
**Website**
1. **A submitted lead leaves nothing in the browser.** `OnDeviceLeadService` replaces `OutboxLeadService`: it validates, returns a reference and removes the draft. The form hook removes draft and files after success for every adapter, and cancels a pending save first.
2. **The retention sweep runs on every page** (`sweepLocalData`), not only when a form opens. It never creates a database for visitors who have none.
3. **Legal texts follow the build.** Two flags, `leadApi` and `deviceOnly`, are always opposites and derive from `NEXT_PUBLIC_API_URL`. The texts name GitHub Pages as the host and list every storage key.
4. **No cookies**: the i18n library's locale cookie is off (`localeCookie: false`); the locale is always in the URL.
5. **City answers that look like contact details** (digits, `@`, links) are left out of the WhatsApp summary, so they never reach a `wa.me` URL.
6. **Legal notes are private.** Public bodies hold only `<!-- TODO(who) N.. -->` markers; the notes live in `docs/private/legal-drafts/acik-notlar.md`. An approved text may contain no comment except `if:` markers.

**Admin panel / API** (before it goes to production)

7. Won leads are kept 2 years from the status change; leads with a `sent` or `paid` payment link are never purged by the job.
8. `quoteReference`, `lead` and `description` of a payment link are frozen after `draft`, like amount and URL. Notes stay editable.
9. Staff notes on a lead are encrypted (older plain notes stay readable); reads and lists of customer files are audited.
10. Logged errors contain stack frames only and no bound SQL values, in our logger and in Payload's.
11. `TRUSTED_PROXY_HOPS` is required in production: with 0 behind a proxy, all visitors share one rate-limit bucket.

## Consequences
- If the visitor closes the result screen before pressing WhatsApp, the request is gone and must be filled in again. We prefer that to keeping a copy they were told is not kept.
- When the host changes from GitHub Pages, the host sentence in the KVKK and privacy texts must change with it.
- The old notes remain in the git history. Removing them means rewriting public history, which is the owner's decision.

## Still open before the API is public
Bot protection (Turnstile or similar), a CSP for the admin panel, lead notification e-mail (M6), and a lawyer's review of all legal texts.
