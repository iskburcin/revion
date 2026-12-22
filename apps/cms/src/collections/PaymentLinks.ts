import type { CollectionBeforeChangeHook, CollectionBeforeValidateHook, CollectionConfig, FieldAccess } from 'payload';
import {
  PAYMENT_AMOUNT_MAX,
  PAYMENT_CURRENCIES,
  PAYMENT_DESCRIPTION_MAX,
  PAYMENT_LINK_LOCKED_FIELDS,
  PAYMENT_LINK_STATUSES,
  PAYMENT_NOTES_MAX,
  PAYMENT_PROVIDERS,
  PAYMENT_QUOTE_REF_MAX,
  PROVIDER_URL_MAX_LENGTH,
  containsCardNumber,
  createPaymentLinkReference,
  paymentAmountIssue,
  paymentLinkTransitionIssue,
  providerUrlIssue,
  type PaymentLinkStatus,
} from '@zarf/schemas';
import { canManagePaymentLinks, hasRole, nobody, ownerOnlyFieldAccess } from '../access/roles';
import { auditAfterChangeStrict, auditAfterDelete, auditList, auditRead } from '../hooks/audit';
import { createCmsLogger } from '../lib/logger';
import { userError } from '../lib/user-error';

const log = createCmsLogger('payment-links');

/**
 * Payment-link register (plan Z7, Z-D3; ADR-0024). Phase 1: staff create the "Linkle Ödeme"
 * link in the provider's own panel (PayTR / Paynkolay) and record it here to track who was
 * sent what and whether it was paid. NO card data, NO provider API, never public.
 *  - owner + sales read/create/update; nobody deletes (a mistake is `cancelled`, the record stays
 *    for the books: VUK 5 years, data-model.md §3);
 *  - status follows PAYMENT_LINK_TRANSITIONS; only the owner sets `paid` or cancels a sent link;
 *  - provider, URL, amount and currency are frozen once the link left `draft`;
 *  - every create/update/read/list is audit-logged (names of changed fields only); a failed audit
 *    write rolls the change back (strict audit);
 *  - sentAt / paidAt are stamped by the server on the status change, never taken from the client.
 * Security + dba review (Z7): exact host allow-list, card-number guard on free text, lead
 * relation SET NULL (the KVKK purge must not delete payment records) with depth 0.
 */

/** Set once on the server, never editable through the API. */
const immutable: { update: FieldAccess } = { update: () => false };

interface PaymentLinkData {
  reference?: string;
  quoteReference?: string;
  description?: string;
  notes?: string | null;
  provider?: string;
  providerUrl?: string;
  amount?: number;
  currency?: string;
  status?: PaymentLinkStatus;
  sentAt?: string | null;
  paidAt?: string | null;
  createdBy?: unknown;
  lead?: unknown;
}

/** A relationship may arrive populated (`{ id }`) or as an id, and form posts may send the id as text. */
function relationId(value: unknown): unknown {
  const id = typeof value === 'object' && value !== null && 'id' in value ? (value as { id: unknown }).id : value;
  if (id === undefined || id === null || id === '') return null;
  return typeof id === 'number' ? String(id) : id;
}

/** Turkish messages for staff; pure so the rules are unit-tested (same rules as the schema). */
export function paymentLinkIssues(args: {
  operation: 'create' | 'update';
  isOwner: boolean;
  data: PaymentLinkData;
  originalDoc?: PaymentLinkData | null;
}): string[] {
  const { operation, isOwner, data, originalDoc } = args;
  const merged: PaymentLinkData = { ...(originalDoc ?? {}), ...data };
  const issues: string[] = [];

  for (const [label, text] of [
    ['Teklif referansı', merged.quoteReference],
    ['Açıklama', merged.description],
    ['İç notlar', merged.notes],
  ] as const) {
    if (typeof text === 'string' && containsCardNumber(text))
      issues.push(`${label}: kart numarası yazılamaz (kart bilgisi hiçbir yerde tutulmaz).`);
  }

  const amount = paymentAmountIssue(merged.amount);
  if (amount) issues.push(`Tutar geçersiz: 0'dan büyük, en fazla 2 ondalık olmalı (${amount}).`);
  const url = providerUrlIssue(merged.provider, merged.providerUrl);
  if (url) issues.push(`Ödeme linki geçersiz: sağlayıcının kendi https adresi olmalı (${url}).`);

  const from = operation === 'create' ? null : (originalDoc?.status ?? 'draft');
  const to = merged.status ?? 'draft';
  const transition = paymentLinkTransitionIssue({ from, to, isOwner });
  if (transition) issues.push(`Durum değişikliğine izin yok: ${transition}.`);

  if (operation === 'update' && originalDoc && originalDoc.status && originalDoc.status !== 'draft') {
    const changed = PAYMENT_LINK_LOCKED_FIELDS.filter(
      (field) => field in data && relationId(data[field]) !== relationId(originalDoc[field]),
    );
    if (changed.length)
      issues.push(`Gönderilmiş linkte değiştirilemez: ${changed.join(', ')}. Linki iptal edip yenisini oluşturun.`);
  }
  return issues;
}

/**
 * Fills server-side fields: reference + creator on create, sentAt/paidAt on the status change.
 * Client values for sentAt/paidAt are always dropped (security review Z7: no backdating, no
 * clearing, no paidAt on an unpaid link); they are stamped only when the status enters
 * sent / paid.
 */
export function paymentLinkServerFields(args: {
  operation: 'create' | 'update';
  data: PaymentLinkData;
  originalDoc?: PaymentLinkData | null;
  userId?: string | number | null;
  now?: Date;
  reference?: () => string;
}): PaymentLinkData {
  const { operation, data, originalDoc, userId, now = new Date(), reference = createPaymentLinkReference } = args;
  const next: PaymentLinkData = { ...data };
  delete next.sentAt;
  delete next.paidAt;
  const stamp = now.toISOString();
  if (operation === 'create') {
    next.reference = reference();
    next.createdBy = userId ?? null;
    next.sentAt = next.status === 'sent' ? stamp : null;
    next.paidAt = null;
    return next;
  }
  // Server-owned on update too (field access also blocks them; this is defence in depth).
  delete next.reference;
  delete next.createdBy;
  const from = originalDoc?.status ?? 'draft';
  const to = next.status ?? from;
  if (from === 'draft' && to === 'sent') next.sentAt = stamp;
  if (from !== 'paid' && to === 'paid') next.paidAt = stamp;
  return next;
}

const beforeValidate: CollectionBeforeValidateHook = ({ data, originalDoc, operation, req }) => {
  const issues = paymentLinkIssues({
    operation: operation === 'create' ? 'create' : 'update',
    isOwner: hasRole(req.user as never, 'owner'),
    data: (data ?? {}) as PaymentLinkData,
    originalDoc: (originalDoc ?? null) as PaymentLinkData | null,
  });
  if (issues.length) {
    // Rule names only: never the values (they may hold customer data).
    log.warn('payment link rejected', { operation, count: issues.length });
    throw userError(issues.join(' '));
  }
  return data;
};

/** Retries the random reference when it is already taken (the unique index stays the backstop). */
export async function uniquePaymentLinkReference(
  exists: (reference: string) => Promise<boolean>,
  create: () => string = createPaymentLinkReference,
  attempts = 5,
): Promise<string> {
  for (let i = 0; i < attempts; i++) {
    const candidate = create();
    if (!(await exists(candidate))) return candidate;
  }
  log.error('payment link reference collisions', { attempts });
  throw userError('Referans üretilemedi, lütfen tekrar kaydedin.');
}

const beforeChange: CollectionBeforeChangeHook = async ({ data, originalDoc, operation, req }) => {
  const reference =
    operation === 'create'
      ? await uniquePaymentLinkReference(async (candidate) => {
          const found = await req.payload.count({
            collection: 'payment-links',
            where: { reference: { equals: candidate } },
            overrideAccess: true,
            req,
          });
          return found.totalDocs > 0;
        })
      : undefined;
  return paymentLinkServerFields({
    operation: operation === 'create' ? 'create' : 'update',
    data: data as PaymentLinkData,
    originalDoc: (originalDoc ?? null) as PaymentLinkData | null,
    userId: (req.user as { id?: string | number } | null)?.id ?? null,
    ...(reference ? { reference: () => reference } : {}),
  });
};

const STATUS_LABELS: Record<PaymentLinkStatus, { tr: string; en: string }> = {
  draft: { tr: 'Taslak', en: 'Draft' },
  sent: { tr: 'Gönderildi', en: 'Sent' },
  paid: { tr: 'Ödendi', en: 'Paid' },
  cancelled: { tr: 'İptal', en: 'Cancelled' },
  expired: { tr: 'Süresi doldu', en: 'Expired' },
};

export const PaymentLinks: CollectionConfig = {
  slug: 'payment-links',
  labels: {
    singular: { tr: 'Ödeme linki', en: 'Payment link' },
    plural: { tr: 'Ödeme linkleri', en: 'Payment links' },
  },
  admin: {
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'quoteReference', 'amount', 'currency', 'provider', 'status', 'sentAt', 'paidAt'],
    group: { tr: 'Talepler', en: 'Leads' },
    listSearchableFields: ['reference', 'quoteReference'],
    description: {
      tr: 'Linkle Ödeme kayıtları. Link sağlayıcının panelinde oluşturulur, buraya yalnızca adresi ve durumu yazılır. Kart bilgisi hiçbir alana yazılmaz.',
      en: 'Payment-link register. Links are created in the provider panel; only the URL and status are recorded here. Never enter card data.',
    },
  },
  access: {
    read: canManagePaymentLinks,
    create: canManagePaymentLinks,
    update: canManagePaymentLinks,
    delete: nobody,
  },
  hooks: {
    beforeValidate: [beforeValidate],
    beforeChange: [beforeChange],
    afterChange: [auditAfterChangeStrict],
    afterRead: [auditRead],
    afterOperation: [auditList],
    afterDelete: [auditAfterDelete],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'reference',
          type: 'text',
          unique: true,
          index: true,
          access: immutable, // the beforeChange hook sets it on create, ignoring client input
          admin: { readOnly: true, description: { tr: 'Otomatik (ör. ODM-261220-7K3M).', en: 'Automatic.' } },
          label: { tr: 'Referans', en: 'Reference' },
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'draft',
          index: true,
          label: { tr: 'Durum', en: 'Status' },
          options: PAYMENT_LINK_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] })),
          admin: { description: { tr: '"Ödendi" ve gönderilmiş linkin iptali yalnızca yönetici (owner) tarafından.', en: 'Only the owner marks paid or cancels a sent link.' } },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'quoteReference',
          type: 'text',
          required: true,
          index: true,
          maxLength: PAYMENT_QUOTE_REF_MAX,
          label: { tr: 'Teklif referansı', en: 'Quote reference' },
        },
        {
          name: 'lead',
          type: 'relationship',
          relationTo: 'leads',
          index: true,
          // Never pull the lead's decrypted contact data into a payment-link read (security Z7).
          maxDepth: 0,
          label: { tr: 'Talep (müşteri)', en: 'Lead (customer)' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'amount',
          type: 'number',
          required: true,
          min: 0.01,
          max: PAYMENT_AMOUNT_MAX,
          label: { tr: 'Tutar (vergiler dahil)', en: 'Amount (taxes included)' },
        },
        {
          name: 'currency',
          type: 'select',
          required: true,
          defaultValue: 'TRY',
          options: PAYMENT_CURRENCIES.map((value) => ({ value, label: value })),
          label: { tr: 'Para birimi', en: 'Currency' },
        },
        {
          name: 'provider',
          type: 'select',
          required: true,
          options: PAYMENT_PROVIDERS.map((value) => ({ value, label: value === 'paytr' ? 'PayTR' : 'Paynkolay' })),
          label: { tr: 'Sağlayıcı', en: 'Provider' },
        },
      ],
    },
    {
      name: 'providerUrl',
      type: 'text',
      required: true,
      maxLength: PROVIDER_URL_MAX_LENGTH,
      label: { tr: 'Sağlayıcı ödeme linki', en: 'Provider payment link' },
      admin: {
        description: {
          tr: 'Sağlayıcı panelinde oluşturulan link (yalnızca https ve sağlayıcının kendi alan adı). Gönderildikten sonra değiştirilemez.',
          en: 'Link created in the provider panel (https, provider host only). Frozen once sent.',
        },
      },
    },
    {
      name: 'description',
      type: 'text',
      required: true,
      maxLength: PAYMENT_DESCRIPTION_MAX,
      label: { tr: 'Açıklama', en: 'Description' },
      admin: {
        description: {
          tr: 'Neyin ödemesi (ör. "Teklif T-12 avans"). Müşteri adı, TCKN, IBAN veya kart bilgisi yazmayın: ödeme sayfasında görünebilir.',
          en: 'What the payment is for. No customer names, ID numbers, IBAN or card data.',
        },
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'sentAt',
          type: 'date',
          // Stamped by the beforeChange hook on draft→sent; client values are ignored.
          admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
          label: { tr: 'Gönderim', en: 'Sent at' },
        },
        {
          name: 'paidAt',
          type: 'date',
          access: { update: ownerOnlyFieldAccess }, // null on create (hook), stamped when the owner marks paid
          admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
          label: { tr: 'Ödeme', en: 'Paid at' },
        },
        { name: 'expiresAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } }, label: { tr: 'Son geçerlilik', en: 'Expires at' } },
      ],
    },
    {
      name: 'notes',
      type: 'textarea',
      maxLength: PAYMENT_NOTES_MAX,
      label: { tr: 'İç notlar', en: 'Internal notes' },
      admin: {
        description: {
          tr: 'Yalnızca iç not. Kart bilgisi, TCKN, IBAN veya sağlık gibi özel nitelikli veri yazmayın.',
          en: 'Internal only. No card data, ID numbers, IBAN or special-category data.',
        },
      },
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      maxDepth: 0,
      access: immutable, // the beforeChange hook sets it on create, ignoring client input
      admin: { readOnly: true, position: 'sidebar' },
      label: { tr: 'Oluşturan', en: 'Created by' },
    },
  ],
};
