import type { Field } from 'payload';
import { contentFlagsSchema, taxNumberSchema, type ContentFlags } from '@zarf/schemas';

/**
 * Site-settings fields for company identity and content flags (ADR-0021). Validation
 * reuses the shared schemas, so the admin, the seed and the website agree.
 */

export const validateTaxNumber = (value: unknown): true | string =>
  value == null || value === '' || taxNumberSchema.safeParse(value).success
    ? true
    : 'VKN tam 10 hane olmalı (yalnızca rakam). TC kimlik no (11 hane) herkese açık sayfada yayımlanamaz.';

const DOMAIN = /^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;
export const validateDomain = (value: unknown): true | string =>
  value == null || value === '' || (typeof value === 'string' && DOMAIN.test(value))
    ? true
    : 'Yalnızca alan adı yazın, ör. www.zarfakustik.com (https:// ve / olmadan).';

const ownerNote = {
  tr: 'Sözleşme / doğrulama tamamlanmadan açmayın.',
  en: 'Do not switch on before the contract / verification is done.',
};

export const contentFlagFields: Field[] = [
  {
    name: 'flags',
    type: 'group',
    label: { tr: 'İçerik bayrakları', en: 'Content flags' },
    fields: [
      {
        name: 'paymentBadges',
        type: 'checkbox',
        defaultValue: false,
        label: { tr: 'Ödeme rozetlerini göster', en: 'Show payment badges' },
        admin: {
          description: {
            tr: `Sanal POS onayı ve HTTPS sonrası açılır. ${ownerNote.tr}`,
            en: `After virtual-POS approval and HTTPS. ${ownerNote.en}`,
          },
        },
      },
      {
        name: 'installments',
        type: 'checkbox',
        defaultValue: false,
        label: { tr: 'Taksit metnini göster', en: 'Show instalment wording' },
        admin: {
          description: {
            tr: `Taksit koşulları sağlayıcı sözleşmesiyle kesinleşince açılır. ${ownerNote.tr}`,
            en: `Once instalment terms are confirmed by the provider. ${ownerNote.en}`,
          },
        },
      },
      {
        name: 'accreditedPartner',
        type: 'group',
        label: { tr: 'Akredite ölçüm partneri', en: 'Accredited measurement partner' },
        admin: {
          description: {
            tr: 'Boşken sitede hiçbir akreditasyon kurumu anılmaz. Yalnızca akreditasyonu ve kapsamı doğrulanmış laboratuvar girilir; ZARF Akustik kendisi akredite değildir.',
            en: 'While empty, no accreditation body is named. Only a lab whose accreditation and scope are verified.',
          },
        },
        fields: [
          { name: 'enabled', type: 'checkbox', defaultValue: false, label: { tr: 'Partneri göster', en: 'Show partner' } },
          { name: 'name', type: 'text', label: { tr: 'Laboratuvar adı', en: 'Lab name' } },
          { name: 'accreditationNumber', type: 'text', label: { tr: 'Akreditasyon no', en: 'Accreditation no.' } },
          { name: 'scope', type: 'textarea', localized: true, label: { tr: 'Akreditasyon kapsamı', en: 'Scope' } },
          { name: 'verifiedAt', type: 'date', label: { tr: 'Doğrulama tarihi', en: 'Verified on' } },
          {
            name: 'url',
            type: 'text',
            label: { tr: 'Sertifika bağlantısı (https)', en: 'Certificate link (https)' },
            validate: (v: unknown) =>
              v == null || v === '' || (typeof v === 'string' && v.startsWith('https://')) ? true : 'https:// ile başlamalı',
          },
        ],
      },
    ],
  },
];

/** Raw `flags` group as Payload returns it for one locale. */
export interface FlagsGroup {
  paymentBadges?: boolean | null;
  installments?: boolean | null;
  accreditedPartner?: {
    enabled?: boolean | null;
    name?: string | null;
    accreditationNumber?: string | null;
    scope?: { tr?: string | null; en?: string | null } | string | null;
    verifiedAt?: string | null;
    url?: string | null;
  } | null;
}

/**
 * Maps the admin group to `ContentFlags`. An enabled partner with missing or invalid data
 * falls back to `null` (no lab named) instead of showing half-verified details.
 * `scope` must be both locales (fetch with `locale: 'all'`).
 */
export function toContentFlags(group: FlagsGroup | null | undefined): ContentFlags {
  const partner = group?.accreditedPartner;
  const scope = partner?.scope && typeof partner.scope === 'object' ? partner.scope : null;
  const candidate = partner?.enabled
    ? {
        name: partner.name ?? '',
        accreditationNumber: partner.accreditationNumber ?? '',
        scope: { tr: scope?.tr ?? '', en: scope?.en || scope?.tr || '' },
        verifiedAt: partner.verifiedAt?.slice(0, 10) ?? '',
        ...(partner.url ? { url: partner.url } : {}),
      }
    : null;
  const parsed = contentFlagsSchema.safeParse({
    payments: { badgesEnabled: Boolean(group?.paymentBadges), installmentsEnabled: Boolean(group?.installments) },
    trust: { turkakPartner: candidate },
  });
  if (parsed.success) return parsed.data;
  return contentFlagsSchema.parse({
    payments: { badgesEnabled: Boolean(group?.paymentBadges), installmentsEnabled: Boolean(group?.installments) },
  });
}
