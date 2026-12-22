import type { Access, CollectionBeforeChangeHook, CollectionConfig, FieldAccess, Where } from 'payload';
import {
  LEGAL_PAGE_KINDS,
  LEGAL_PAGE_SLUGS,
  LEGAL_REVIEW_STATUSES,
  LEGAL_TODO_MARKER,
  hasLegalTodo,
  legalBodySyntaxIssues,
} from '@zarf/schemas';
import { hasRole, isContentEditor } from '../access/roles';
import { auditAfterChange, auditAfterDelete } from '../hooks/audit';
import { userError } from '../lib/user-error';

/**
 * Corporate and legal pages (brand doc §5.9, §6; plan Ç4; ADR-0021). Mirrors
 * `legalPageSchema`. Versions keep every earlier text (who changed what, when), which
 * matters for contracts. The public API only ever sees lawyer-approved texts, and only
 * the owner can mark a text as approved.
 */

/** Editors read everything; the public reads approved texts only. */
export const approvedOrEditor: Access = ({ req }) => {
  if (hasRole(req.user as never, 'owner', 'editor')) return true;
  return { reviewStatus: { equals: 'lawyer-approved' } } satisfies Where;
};

const ownerOnly: FieldAccess = ({ req }) => hasRole(req.user as never, 'owner');

interface LegalData {
  slug?: string;
  kind?: string;
  title?: string | null;
  version?: string;
  reviewStatus?: string;
  effectiveDate?: string | null;
  body?: string | null;
}

/** Fields whose change makes an approved text a different text (needs a new lawyer review). */
export const LEGAL_REVIEWED_FIELDS = ['slug', 'kind', 'title', 'version', 'effectiveDate', 'body'] as const;

/** Turkish messages for the editor when a text is marked approved too early (same rules as the schema). */
export function legalApprovalIssues(data: LegalData): string[] {
  if (data.reviewStatus !== 'lawyer-approved') return [];
  const issues: string[] = [];
  if (!data.effectiveDate) issues.push('Avukat onaylı metin için yürürlük tarihi gerekli.');
  if (data.body && hasLegalTodo(data.body)) issues.push(`Onaylı metinde "${LEGAL_TODO_MARKER}" / "TODO(abi)" notu kalamaz.`);
  return issues;
}

/**
 * Approval is bound to the exact text that was approved (security + dba review, ADR-0021):
 *  - a non-owner can never create or keep an approved text: create starts as draft, and any
 *    change to a reviewed field of an approved page sends it back to draft;
 *  - the owner may keep an approved page approved only while publishing a new text version
 *    (changed `version`), so every public text has its own version number.
 * Returns the review status the save must store.
 */
export function legalStatusAfterEdit(args: {
  operation: 'create' | 'update';
  isOwner: boolean;
  data: LegalData;
  originalDoc?: LegalData | null;
}): string {
  const { operation, isOwner, data, originalDoc } = args;
  const requested = data.reviewStatus ?? originalDoc?.reviewStatus ?? 'draft';
  if (requested !== 'lawyer-approved') return requested;
  if (!isOwner) {
    if (operation === 'create' || originalDoc?.reviewStatus !== 'lawyer-approved') return 'draft';
  }
  if (operation === 'create' || !originalDoc) return requested;
  const changed = LEGAL_REVIEWED_FIELDS.filter(
    (field) => field in data && (data[field] ?? null) !== (originalDoc[field] ?? null),
  );
  if (changed.length === 0) return requested;
  if (isOwner && changed.includes('version')) return requested;
  return 'draft';
}

/** An approved text must be final in every locale, not only in the one being saved. */
export function legalLocaleIssues(bodies: Record<string, string | null | undefined>): string[] {
  return Object.entries(bodies)
    .filter(([, body]) => typeof body === 'string' && hasLegalTodo(body))
    .map(([locale]) => `"${locale}" dilindeki metinde TODO notu var; onay tüm diller için geçerlidir.`);
}

const beforeChangeReview: CollectionBeforeChangeHook = async ({ data, originalDoc, operation, req }) => {
  const isOwner = hasRole(req.user as never, 'owner');
  const original = (originalDoc ?? null) as (LegalData & { id?: string | number }) | null;
  const next = data as LegalData;
  next.reviewStatus = legalStatusAfterEdit({
    operation: operation === 'create' ? 'create' : 'update',
    isOwner,
    data: next,
    originalDoc: original,
  });
  const issues = legalApprovalIssues({ ...original, ...next });
  // Same syntax the static build resolves (ADR-0024): a broken block would fail the site build.
  if (typeof next.body === 'string')
    issues.push(...legalBodySyntaxIssues(next.body).map((issue) => `Metin söz dizimi: ${issue}.`));
  if (next.reviewStatus === 'lawyer-approved' && original?.id !== undefined) {
    // Body is localized and each locale is saved on its own: check the other locales too.
    const all = (await req.payload.findByID({
      collection: 'legal-pages',
      id: original.id,
      locale: 'all',
      depth: 0,
      overrideAccess: true,
      req,
    })) as unknown as { body?: Record<string, string | null> | null };
    const bodies = { ...(all.body ?? {}) };
    if (req.locale && typeof next.body === 'string') bodies[req.locale] = next.body;
    issues.push(...legalLocaleIssues(bodies));
  }
  if (issues.length) throw userError(`Kaydedilemedi: ${issues.join(' ')}`);
  return data;
};

export const LegalPages: CollectionConfig = {
  slug: 'legal-pages',
  labels: {
    singular: { tr: 'Yasal sayfa', en: 'Legal page' },
    plural: { tr: 'Kurumsal ve yasal sayfalar', en: 'Corporate & legal pages' },
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'version', 'reviewStatus', 'effectiveDate'],
    group: { tr: 'İçerik', en: 'Content' },
    description: {
      tr: 'Metinler avukat onayından önce yayımlanmaz. Taslaklarda "TODO(hukuk)" işareti kalır.',
      en: 'Texts are not published before a lawyer approves them.',
    },
  },
  access: {
    read: approvedOrEditor,
    create: isContentEditor,
    update: isContentEditor,
    // Contract history: only the owner may delete.
    delete: ({ req }) => hasRole(req.user as never, 'owner'),
    readVersions: isContentEditor,
  },
  // Unlimited: distance-sales / KVKK records must show which text was in force when (dba review).
  versions: { maxPerDoc: 0 },
  hooks: {
    beforeChange: [beforeChangeReview],
    afterChange: [auditAfterChange],
    afterDelete: [auditAfterDelete],
  },
  fields: [
    {
      name: 'slug',
      type: 'select',
      required: true,
      unique: true,
      index: true,
      options: [...LEGAL_PAGE_SLUGS],
      label: { tr: 'Sayfa (URL)', en: 'Page (slug)' },
      admin: { position: 'sidebar' },
    },
    {
      name: 'kind',
      type: 'select',
      required: true,
      options: LEGAL_PAGE_KINDS.map((value) => ({
        value,
        label: { corporate: { tr: 'Kurumsal', en: 'Corporate' }, legal: { tr: 'Yasal', en: 'Legal' } }[value],
      })),
      label: { tr: 'Tür', en: 'Kind' },
      admin: { position: 'sidebar' },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      label: { tr: 'Footer sırası', en: 'Footer order' },
      admin: { position: 'sidebar' },
    },
    { name: 'title', type: 'text', required: true, localized: true, label: { tr: 'Başlık', en: 'Title' } },
    {
      type: 'row',
      fields: [
        {
          name: 'version',
          type: 'text',
          required: true,
          defaultValue: '0.1',
          label: { tr: 'Metin sürümü', en: 'Text version' },
          validate: (v: unknown) => (typeof v === 'string' && /^\d+\.\d+$/.test(v) ? true : 'ör. 1.0'),
        },
        {
          name: 'effectiveDate',
          type: 'date',
          label: { tr: 'Yürürlük tarihi', en: 'Effective date' },
          admin: { date: { pickerAppearance: 'dayOnly' } },
        },
      ],
    },
    {
      name: 'reviewStatus',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: LEGAL_REVIEW_STATUSES.map((value) => ({
        value,
        label: {
          draft: { tr: 'Taslak (avukat onayı bekliyor)', en: 'Draft (awaiting lawyer)' },
          'lawyer-approved': { tr: 'Avukat onaylı', en: 'Lawyer-approved' },
        }[value],
      })),
      label: { tr: 'İnceleme durumu', en: 'Review status' },
      access: { create: ownerOnly, update: ownerOnly },
      admin: {
        position: 'sidebar',
        description: {
          tr: 'Yalnızca sahip "Avukat onaylı" yapabilir. Onaylı metin değişirse taslağa döner; sahip yeni sürüm numarasıyla yeniden onaylar.',
          en: 'Only the owner can approve. Editing an approved text returns it to draft; the owner re-approves with a new version.',
        },
      },
    },
    {
      name: 'body',
      type: 'textarea',
      required: true,
      localized: true,
      label: { tr: 'Metin (Markdown)', en: 'Body (Markdown)' },
      admin: { rows: 24 },
    },
  ],
};
