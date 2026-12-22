# ADR-0024: Corporate/legal pages, footer and payment-link register (module Z7)

- **Status:** accepted
- **Date:** 2026-12-20
- **Builds on:** ADR-0021 (legal page model, content flags, site identity). Brand rules: [`docs/brand/zarf-akustik.md`](../brand/zarf-akustik.md) §6
- **Reviewed by:** security, dba, backend, ux-content agents

## Context
The owner is applying for a PayTR / Paynkolay virtual POS ("Linkle Ödeme"). Providers check the site for: company details, a service/payment process page, a distance contract and pre-contract information, cancellation/refund terms, KVKK, privacy and cookie texts, and footer links to all of them (plan §6). The texts were drafted by the ux-content agent (private folder, 2026-12-20). They are **drafts**: a lawyer has not reviewed them yet (Z-S5). The site must never collect card data. Payment badges and instalment wording may appear only after the provider approves them (plan Ç2, Ç3).

## Decision
1. **Nine pages, nine routes.** `/hakkimizda`, `/iletisim`, `/hizmet-ve-odeme-sureci`, `/mesafeli-hizmet-sozlesmesi`, `/on-bilgilendirme-formu`, `/iptal-iade-cayma`, `/kvkk`, `/gizlilik`, `/cerez-politikasi` (tr + en). Each is a static folder under `app/[locale]/` with a two-line `page.tsx` that uses the shared `LegalRoute` / `LegalArticle` and `legalPageMetadata`. Static folders take priority over the `[door]` segment. The H1 is the page title from the data. `/iletisim` keeps its contact card, map and social links around the data body. `/hakkimizda` adds the company register, which is rendered from the site identity rather than Markdown, so VKN, e-mail and domain appear as soon as they are set. `/kvkk` keeps the "Verilerimi sil" control.
2. **Texts are data.** The bodies live in `packages/content/src/legal/bodies-{tr,en}.ts` and the CMS seed copies them. English is a short summary that says the Turkish text prevails (`TODO(abi Z-S9)`). Body syntax:
   - HTML comments hold every `TODO(abi)`, `TODO(hukuk)` and `TODO(dev)` note and every deviation note. They are kept as data and never rendered.
   - `<!-- if:flag -->…<!-- /if:flag -->` covers `paymentBadges`, `installments`, `email`, `domain` and `vkn`.
   - `{{token}}` covers `legalName`, `taxOffice`, `vkn`, `address`, `phone`, `email` and `domain`. These come from the site identity, so the bodies never hard-code `info@zarfakustik.com` before the domain is live.
3. **Fail-closed resolver** (`apps/web/src/lib/legal-body.ts`, which is pure and runs at build time). The build throws on:
   - an unknown flag or token;
   - an unbalanced or nested block;
   - an unterminated comment;
   - a token without a value outside its guard block;
   - any `TODO(` left after resolution.

   Lines that only held a comment are dropped with their line break, so lists stay intact. Consecutive plain lines become separate paragraphs (contract clauses, address lines). All regexes are linear.
4. **Markdown renderer** (shared with the blog) gains pipe tables, `---` rules and inline `code`, plus an optional `resolveHref`. Legal bodies rewrite only links that match `^/[a-z0-9-]+(/…)*/?(#…)?$` to `<base path>/<locale>/…`, and the existing `SAFE_HREF` check still runs afterwards. Below `sm`, tables turn into label/value cards (`data-label`), so they never cause horizontal scrolling (rule 11).
5. **Drafts.** While `reviewStatus` is `draft`, a page shows a discreet "Taslak — hukuki inceleme bekleniyor" note and the version / effective date, gets `robots: noindex, follow`, and is left out of `sitemap.xml`. Approval now also requires that **no** `TODO(` remains (`hasLegalTodo`, in both the schema and the CMS), not only `TODO(hukuk)`.
6. **Footer.**
   - The "Kurumsal" column links all nine pages in data order. Pre-analysis moves to "Keşfedin".
   - The company block shows legal name · tax office · VKN (only when set) / address · phone · e-mail (only when set).
   - The payment badge area (`PaymentBadges`) uses neutral **text** badges: Visa, Mastercard, Troy and "Linkle Ödeme" (a message key). There is no "SSL" badge. The card list must match the provider contract and is adjusted before the flag is switched on. There are no logo files. It renders nothing unless `payments.badgesEnabled`. The instalment note needs `installmentsEnabled` as well.
   - The "256-bit" claim was removed. Wording comes from the provider later.
   - `ROUTES.about` now points to `/hakkimizda`.
7. **Payment-link register** (CMS collection `payment-links`, phase 1 of plan Z-D3). It is a manual record, with no provider API and no card data.
   - **Fields:**
     - `reference` (ODM-YYMMDD-XXXX, server-set, immutable)
     - `quoteReference`
     - `lead` (relation, `maxDepth: 0`, ON DELETE SET NULL)
     - `amount` (numeric(12,2), > 0, ≤ 10M, at most 2 decimals) + `currency` (TRY/EUR/USD)
     - `description`
     - `provider` (paytr | paynkolay) + `providerUrl`
     - `status` (draft/sent/paid/cancelled/expired)
     - `sentAt` / `paidAt`: read-only, stamped only by the server on draft→sent and →paid. Client values are always dropped, so they cannot be backdated, cleared or set on an unpaid link. `paidAt` is owner-only.
     - `expiresAt`, `notes`, `createdBy` (server-set)
   - **Rules** (shared in `@zarf/schemas/payment-link`, enforced in `beforeValidate`):
     - `providerUrl` must be https, with no credentials or port, and its hostname must be in that provider's exact allow-list (`PAYMENT_PROVIDER_HOSTS`, `TODO(abi Z-S4)` confirm);
     - status machine: draft→sent|cancelled; sent→paid|cancelled|expired; expired→cancelled; paid and cancelled are final;
     - only the **owner** sets `paid` or cancels a sent link;
     - provider, URL, amount and currency are frozen once the link has left `draft`;
     - free text is rejected if it contains a Luhn-valid card number.
   - **Access:** owner and sales read/create/update. **Nobody deletes**: a mistake is `cancelled`, and the record is kept for the books.
   - **Audit:** create, update, delete, single read and list are all audited. Payment links use `auditAfterChangeStrict`: a failed audit write fails the change, so the transaction rolls back. `auditList` / `auditRead` are now generic (`<slug>.list` / `<slug>.read`), and the lead aliases are kept.
   - **Migration** `20261220_204633_z7_payment_links`: generated by `payload migrate:create` against a throw-away Postgres 16 with every earlier migration applied, then hardened:
     - `SET LOCAL lock_timeout`;
     - numeric(12,2);
     - CHECK amount > 0, CHECK paid ⇒ paid_at, and CHECK reference NOT NULL;
     - `down` drops the locked-document column before the table, and refuses to run while paid records exist.

     Verified: up → down → up, then `migrate:create --skip-empty` reports no drift. The local-API smoke test (sales create/send; editor/anonymous 403; host spoof, card number and locked amount rejected; sales→paid rejected; owner→paid; delete 403; audit rows) passed.

### Review follow-ups (Z7)
- References come from a shared `createReference(prefix)` (`RV` leads, `ODM` payment links). A payment link retries a taken reference up to 5 times; the unique index stays the backstop. The DB also has `CHECK (reference IS NOT NULL)`, verified against Postgres.
- CMS field limits import the schema constants (`PAYMENT_*_MAX`, `PROVIDER_URL_MAX_LENGTH`), and a test keeps them equal.
- The card guard checks joined separator groups (space, dot, dash, underscore) and windows of long digit runs with Luhn.
- Provider URL: look-alike hosts, a trailing dot, credentials and non-default ports are rejected. An explicit `:443` is the default port, which `URL` removes, so it is accepted.
- Legal body syntax (flags, tokens, pairing, open comments) is validated in `@zarf/schemas` (`legalBodySyntaxIssues`). The schema, the CMS save hook and the web resolver all use it.
- Seed: an untouched Z2 placeholder (draft, version 0.1, body starting `TODO(hukuk)`) is replaced by the Z7 text (version 0.2). Pages edited by staff are never overwritten.
- **Open decision (owner):** `/hakkimizda` and `/iletisim` are noindex while they are drafts, like the legal pages. This is an SEO cost for two corporate pages. Approve them early, or index them separately.

## Consequences
- The virtual-POS checklist ([`docs/devops/sanal-pos-basvuru.md`](../devops/sanal-pos-basvuru.md)) is covered for page presence and footer links. Still open: own domain + HTTPS (Z8), VKN (Z-S1), lawyer approval (Z-S5), provider choice and host lists (Z-S4).
- Turning on payment wording is a content change: switch the flags in the CMS **after** updating the flagged sentences to the contract's real terms.
- Status, provider and currency are Postgres enums (Payload select). A new value means `ALTER TYPE … ADD VALUE`, and a value cannot be removed (same cost as ADR-0021).
- Dev databases run with Payload `push` (`payload.config.ts`, non-production). Push follows the Payload schema, so it can turn `amount` back into plain `numeric` and drop the hand-written CHECKs (`amount > 0`, paid ⇒ paid_at, reference NOT NULL). The application validators enforce the same rules, so dev behaviour does not change. Production runs migrations only. The same applies to the Z2 hand edits. Follow-up: run dev on migrations (`push: false`) or add a schema smoke check.
- When a job that expires links is built, add a partial index `(expires_at) WHERE status = 'sent'` (dba).
- Retention: paid records are kept 5 years from the end of the year (VUK md. 253). Drafts, cancelled and expired links can be purged after 1 year; that job does not exist yet (data-model §3).
- No public endpoint exposes payment links, and the site never lists them (anti-phishing). The service/payment and privacy pages tell customers that ZARF never asks for card details by phone, e-mail or WhatsApp.
- The next-intl message bundle still ships the hidden payment strings to the client (as before Z7). They are not rendered.
