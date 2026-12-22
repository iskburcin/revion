import { z } from 'zod';
import { localizedStringSchema } from './i18n';

/**
 * Corporate and legal pages (brand doc §5.9, §6; plan §4 site map; ADR-0021).
 * Texts are drafts until a lawyer approves them (plan Ç4): a draft is never published
 * as binding, and an approved page must have an effective date and no TODO markers.
 */
export const LEGAL_PAGE_SLUGS = [
  'hakkimizda',
  'iletisim',
  'hizmet-ve-odeme-sureci',
  'mesafeli-hizmet-sozlesmesi',
  'on-bilgilendirme-formu',
  'iptal-iade-cayma',
  'kvkk',
  'gizlilik',
  'cerez-politikasi',
] as const;
export type LegalPageSlug = (typeof LEGAL_PAGE_SLUGS)[number];
export const legalPageSlugSchema = z.enum(LEGAL_PAGE_SLUGS);

export const LEGAL_REVIEW_STATUSES = ['draft', 'lawyer-approved'] as const;
export type LegalReviewStatus = (typeof LEGAL_REVIEW_STATUSES)[number];

/** `corporate` = company/contact pages; `legal` = contracts and policies that need a lawyer. */
export const LEGAL_PAGE_KINDS = ['corporate', 'legal'] as const;
export type LegalPageKind = (typeof LEGAL_PAGE_KINDS)[number];

/** Placeholder marker for texts still waiting for the lawyer (Z7). */
export const LEGAL_TODO_MARKER = 'TODO(hukuk)';

/**
 * Any open note in a legal text: TODO(hukuk), TODO(abi), TODO(dev)… (Z7 drafts keep them in
 * HTML comments). An approved text must have none.
 */
export function hasLegalTodo(body: string): boolean {
  if (/TODO\(/.test(body)) return true;
  // Any other note counts too: only `if:` markers may stay in an approved text.
  return (body.match(BODY_COMMENT) ?? []).some((comment) => !/^<!--\s*\/?if:[A-Za-z]+\s*-->$/.test(comment));
}

/**
 * Legal-body syntax (Z7, ADR-0024). HTML comments hold notes; `<!-- if:flag -->…<!-- /if:flag -->`
 * shows a block only when the flag is on; `{{token}}` is filled from the site identity.
 * Validated here (CMS + content) so an editor cannot save a body the static build would reject.
 */
export const LEGAL_BODY_FLAGS = ['paymentBadges', 'installments', 'email', 'domain', 'vkn', 'leadApi', 'deviceOnly'] as const;
export type LegalBodyFlag = (typeof LEGAL_BODY_FLAGS)[number];
export const LEGAL_BODY_TOKENS = ['legalName', 'taxOffice', 'vkn', 'address', 'phone', 'email', 'domain'] as const;
export type LegalBodyToken = (typeof LEGAL_BODY_TOKENS)[number];

const BODY_MARKER = /<!--\s*(\/?)if:([A-Za-z]+)\s*-->/g;
const BODY_TOKEN = /\{\{([A-Za-z]+)\}\}/g;
const BODY_COMMENT = /<!--[\s\S]*?-->/g;

/** Syntax problems of a legal body (empty = fine). Linear regexes only. */
export function legalBodySyntaxIssues(body: string): string[] {
  const issues: string[] = [];
  let open: string | null = null;
  for (const [, closing, name] of body.matchAll(BODY_MARKER)) {
    if (!(LEGAL_BODY_FLAGS as readonly string[]).includes(name!)) issues.push(`unknown legal-body flag "${name}"`);
    else if (!closing) {
      if (open) issues.push(`nested if:${name} inside if:${open}`);
      open = name!;
    } else {
      if (open !== name) issues.push(`unexpected /if:${name}`);
      open = null;
    }
  }
  if (open) issues.push(`unclosed if:${open}`);
  for (const [, name] of body.matchAll(BODY_TOKEN))
    if (!(LEGAL_BODY_TOKENS as readonly string[]).includes(name!)) issues.push(`unknown legal-body token {{${name}}}`);
  const rest = body.replace(BODY_COMMENT, '');
  if (rest.includes('<!--') || rest.includes('-->')) issues.push('unterminated HTML comment');
  return issues;
}

/**
 * The untouched Z2 seed placeholder (version 0.1 draft starting with the TODO marker): the seed may
 * replace it with the Z7 text; anything else belongs to the admin and is never overwritten.
 */
export function isUntouchedLegalPlaceholder(doc: { reviewStatus?: unknown; version?: unknown; body?: unknown }): boolean {
  return (
    doc.reviewStatus === 'draft' &&
    doc.version === '0.1' &&
    typeof doc.body === 'string' &&
    doc.body.startsWith(LEGAL_TODO_MARKER)
  );
}

export const legalPageSchema = z
  .object({
    slug: legalPageSlugSchema,
    kind: z.enum(LEGAL_PAGE_KINDS),
    title: localizedStringSchema,
    /** Text version shown on the page, e.g. "0.1" for a draft, "1.0" for the first approved text. */
    version: z.string().regex(/^\d+\.\d+$/, 'version like 1.0'),
    /** Date the text takes effect (ISO). Drafts may leave it empty. */
    effectiveDate: z.iso.date().nullable(),
    /** Body in Markdown. */
    body: localizedStringSchema,
    reviewStatus: z.enum(LEGAL_REVIEW_STATUSES),
    /** Footer order in the "Kurumsal" column. */
    order: z.number().int().nonnegative(),
  })
  .superRefine((page, ctx) => {
    for (const locale of ['tr', 'en'] as const)
      for (const message of legalBodySyntaxIssues(page.body[locale]))
        ctx.addIssue({ code: 'custom', path: ['body', locale], message });
    if (page.reviewStatus !== 'lawyer-approved') return;
    if (!page.effectiveDate)
      ctx.addIssue({ code: 'custom', path: ['effectiveDate'], message: 'an approved text needs an effective date' });
    if (hasLegalTodo(page.body.tr) || hasLegalTodo(page.body.en))
      ctx.addIssue({ code: 'custom', path: ['body'], message: 'an approved text must not contain TODO notes' });
  });
export type LegalPage = z.infer<typeof legalPageSchema>;
export type LegalPageInput = z.input<typeof legalPageSchema>;

/**
 * A page may be shown as final only after lawyer approval (plan Ç4). Corporate pages are
 * reviewed too: the company register details (künye) are part of the virtual-POS check.
 */
export function isLegalPageFinal(page: Pick<LegalPage, 'reviewStatus'>): boolean {
  return page.reviewStatus === 'lawyer-approved';
}
