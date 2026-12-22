import { z } from 'zod';
import { createReference } from './reference';

/**
 * Payment-link records (plan Z7, Z-D3; ADR-0024). Phase 1 is a MANUAL register in the admin:
 * staff create the "Linkle Ödeme" link in the provider's own panel and paste its URL here.
 * There is no provider API and NO card data anywhere in ZARF systems (brand doc §6).
 * Shared by the CMS collection (validation hooks) and tests.
 */

export const PAYMENT_PROVIDERS = ['paytr', 'paynkolay'] as const;
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

/**
 * Exact host names a provider's hosted payment link may use (security review Z7: exact match on
 * the parsed hostname, never a suffix or substring match).
 * TODO(abi Z-S4): confirm both lists from the provider panel / contract before the first real link.
 */
export const PAYMENT_PROVIDER_HOSTS: Readonly<Record<PaymentProvider, readonly string[]>> = {
  paytr: ['www.paytr.com', 'paytr.com'],
  paynkolay: ['paynkolay.com.tr', 'www.paynkolay.com.tr'],
};

export const PAYMENT_LINK_STATUSES = ['draft', 'sent', 'paid', 'cancelled', 'expired'] as const;
export type PaymentLinkStatus = (typeof PAYMENT_LINK_STATUSES)[number];

export const PAYMENT_CURRENCIES = ['TRY', 'EUR', 'USD'] as const;
export type PaymentCurrency = (typeof PAYMENT_CURRENCIES)[number];

/** Upper bound for one link (sanity check against typos, not a business limit). */
export const PAYMENT_AMOUNT_MAX = 10_000_000;
export const PROVIDER_URL_MAX_LENGTH = 2048;
export const PAYMENT_QUOTE_REF_MAX = 64;
export const PAYMENT_DESCRIPTION_MAX = 200;
export const PAYMENT_NOTES_MAX = 2000;

/**
 * Allowed status changes. `paid` and `cancelled` are final (a correction is a new link);
 * an expired link can only be cancelled.
 */
export const PAYMENT_LINK_TRANSITIONS: Readonly<Record<PaymentLinkStatus, readonly PaymentLinkStatus[]>> = {
  draft: ['sent', 'cancelled'],
  sent: ['paid', 'cancelled', 'expired'],
  expired: ['cancelled'],
  paid: [],
  cancelled: [],
};

/** Status a new record may start with. */
export const PAYMENT_LINK_INITIAL_STATUSES: readonly PaymentLinkStatus[] = ['draft', 'sent'];

/** Fields frozen once a link has left `draft`: the customer may already have the link. */
export const PAYMENT_LINK_LOCKED_FIELDS = [
  'provider',
  'providerUrl',
  'amount',
  'currency',
  'quoteReference',
  'lead',
  'description',
] as const;

/** Positive amount with at most two decimals (Postgres numeric(12,2) would round silently). */
export function paymentAmountIssue(amount: unknown): string | null {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return 'amount must be a number';
  if (amount <= 0) return 'amount must be greater than 0';
  if (amount > PAYMENT_AMOUNT_MAX) return `amount must be at most ${PAYMENT_AMOUNT_MAX}`;
  if (Math.round(amount * 100) !== Number((amount * 100).toFixed(6))) return 'amount: at most 2 decimals';
  return null;
}

/**
 * The provider link must be https, without credentials or port, on one of the provider's
 * exact hosts (so `paytr.com.evil.tld` and a trailing-dot host fail; an explicit `:443` is the
 * default port, which URL normalises away, and is accepted). Returns an issue or null.
 */
export function providerUrlIssue(provider: unknown, value: unknown): string | null {
  if (typeof value !== 'string' || value.length === 0) return 'provider URL is required';
  if (value.length > PROVIDER_URL_MAX_LENGTH) return 'provider URL is too long';
  if (!PAYMENT_PROVIDERS.includes(provider as PaymentProvider)) return 'unknown provider';
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return 'provider URL is not a valid URL';
  }
  if (url.protocol !== 'https:') return 'provider URL must use https';
  if (url.username || url.password) return 'provider URL must not contain credentials';
  if (url.port) return 'provider URL must not contain a port';
  if (!PAYMENT_PROVIDER_HOSTS[provider as PaymentProvider].includes(url.hostname))
    return `provider URL host ${url.hostname} is not a ${String(provider)} host`;
  return null;
}

/**
 * True when the text contains something that looks like a payment card number: Luhn-valid 13–19
 * digits made of consecutive groups of a digit run (space, dot, dash or underscore separators), or
 * any 13–19 digit window of an unseparated run longer than 19 digits. Used to keep card data out of free-text fields.
 */
export function containsCardNumber(text: string): boolean {
  const isPan = (digits: string) => digits.length >= 13 && digits.length <= 19 && luhn(digits);
  // Digit runs with single space, dot, dash or underscore separators (security review Z7).
  for (const match of text.matchAll(/\d(?:[ .\-_]?\d)*/g)) {
    const groups = match[0].split(/[ .\-_]/);
    // Any consecutive separator groups (a PAN typed between other numbers)…
    for (let i = 0; i < groups.length; i++)
      for (let j = i + 1; j <= groups.length; j++) if (isPan(groups.slice(i, j).join(''))) return true;
    // …and every window of an unseparated run longer than a PAN (a PAN glued to other digits).
    for (const group of groups)
      if (group.length > 19)
        for (let start = 0; start + 13 <= group.length; start++)
          for (let len = 13; len <= 19 && start + len <= group.length; len++)
            if (luhn(group.slice(start, start + len))) return true;
  }
  return false;
}

function luhn(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

/**
 * Who may move a link to which status. Sales prepare and send links; only the owner confirms a
 * payment (`paid`) or cancels a link the customer already has (security review Z7).
 */
export function paymentLinkTransitionIssue(args: {
  from: PaymentLinkStatus | null;
  to: PaymentLinkStatus;
  isOwner: boolean;
}): string | null {
  const { from, to, isOwner } = args;
  if (from === null) {
    return PAYMENT_LINK_INITIAL_STATUSES.includes(to) ? null : `a new payment link must start as draft or sent, not ${to}`;
  }
  if (from === to) return null;
  if (!PAYMENT_LINK_TRANSITIONS[from].includes(to)) return `status ${from} → ${to} is not allowed`;
  if (!isOwner && (to === 'paid' || (to === 'cancelled' && from !== 'draft')))
    return `only the owner may set ${to} on a ${from} link`;
  return null;
}

/** Human-friendly payment-link reference, e.g. ODM-261220-7K3M (unique in the database). */
export function createPaymentLinkReference(now?: Date, random?: () => number): string {
  return createReference('ODM', now, random);
}

const noCardData = (label: string) =>
  z.string().refine((text) => !containsCardNumber(text), `${label} must not contain card numbers`);

/** Shape of a payment-link record as staff enter it (the CMS mirrors these rules). */
export const paymentLinkSchema = z
  .object({
    quoteReference: noCardData('quote reference').pipe(z.string().trim().min(1).max(PAYMENT_QUOTE_REF_MAX)),
    amount: z.number().superRefine((amount, ctx) => {
      const issue = paymentAmountIssue(amount);
      if (issue) ctx.addIssue({ code: 'custom', message: issue });
    }),
    currency: z.enum(PAYMENT_CURRENCIES).default('TRY'),
    description: noCardData('description').pipe(z.string().trim().min(1).max(PAYMENT_DESCRIPTION_MAX)),
    provider: z.enum(PAYMENT_PROVIDERS),
    providerUrl: z.string(),
    status: z.enum(PAYMENT_LINK_STATUSES).default('draft'),
    notes: noCardData('notes').pipe(z.string().max(PAYMENT_NOTES_MAX)).optional(),
  })
  .superRefine((link, ctx) => {
    const issue = providerUrlIssue(link.provider, link.providerUrl);
    if (issue) ctx.addIssue({ code: 'custom', path: ['providerUrl'], message: issue });
  });
export type PaymentLinkInput = z.input<typeof paymentLinkSchema>;
