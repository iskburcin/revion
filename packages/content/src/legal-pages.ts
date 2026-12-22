import type { LegalPageInput, LegalPageSlug } from '@zarf/schemas';
import { t } from './helpers';
import { legalBodiesEn } from './legal/bodies-en';
import { legalBodiesTr } from './legal/bodies-tr';

/**
 * Corporate and legal pages (brand doc §5.9, §6; plan §4 site map, Ç4; ADR-0021, ADR-0024).
 * Bodies are the ux-content drafts of 2026-12-20 (Z7). Every page stays `draft` until a
 * lawyer approves it (Z-S5): the site then shows a draft notice and `noindex`.
 * TODO(abi)/TODO(hukuk) notes live in HTML comments inside the bodies (data, never rendered).
 * Phase 2: CMS collection `legal-pages` (the seed copies these).
 */

interface Draft {
  readonly slug: LegalPageSlug;
  readonly kind: LegalPageInput['kind'];
  readonly title: LegalPageInput['title'];
}

/** Footer order of the "Kurumsal" column (plan §4). */
const drafts: readonly Draft[] = [
  { slug: 'hakkimizda', kind: 'corporate', title: t('Hakkımızda ve Firma Künyesi', 'About us and company details') },
  { slug: 'iletisim', kind: 'corporate', title: t('İletişim', 'Contact') },
  { slug: 'hizmet-ve-odeme-sureci', kind: 'legal', title: t('Hizmet ve Ödeme Süreci', 'Service and payment process') },
  { slug: 'mesafeli-hizmet-sozlesmesi', kind: 'legal', title: t('Mesafeli Hizmet Sözleşmesi', 'Distance service contract') },
  { slug: 'on-bilgilendirme-formu', kind: 'legal', title: t('Ön Bilgilendirme Formu', 'Pre-contract information form') },
  { slug: 'iptal-iade-cayma', kind: 'legal', title: t('İptal, İade ve Cayma Koşulları', 'Cancellation, refund and withdrawal') },
  { slug: 'kvkk', kind: 'legal', title: t('KVKK Aydınlatma Metni', 'Privacy notice (KVKK)') },
  { slug: 'gizlilik', kind: 'legal', title: t('Gizlilik Politikası', 'Privacy policy') },
  { slug: 'cerez-politikasi', kind: 'legal', title: t('Çerez Politikası', 'Cookie policy') },
];

export const legalPages: LegalPageInput[] = drafts.map((draft, order) => ({
  slug: draft.slug,
  kind: draft.kind,
  title: draft.title,
  // 0.2 = the Z7 drafted text (0.1 was the Z2 placeholder).
  version: '0.2',
  effectiveDate: null,
  body: t(legalBodiesTr[draft.slug], legalBodiesEn[draft.slug]),
  reviewStatus: 'draft',
  order,
}));
