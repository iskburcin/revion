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
  return /TODO\(/.test(body);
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
