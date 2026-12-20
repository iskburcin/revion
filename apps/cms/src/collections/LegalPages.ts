import type { Access, CollectionConfig, FieldAccess, Where } from 'payload';
import {
  LEGAL_PAGE_KINDS,
  LEGAL_PAGE_SLUGS,
  LEGAL_REVIEW_STATUSES,
  LEGAL_TODO_MARKER,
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
  reviewStatus?: string;
  effectiveDate?: string | null;
  body?: string | null;
}

/** Turkish messages for the editor when a text is marked approved too early (same rules as the schema). */
export function legalApprovalIssues(data: LegalData): string[] {
  if (data.reviewStatus !== 'lawyer-approved') return [];
  const issues: string[] = [];
  if (!data.effectiveDate) issues.push('Avukat onaylı metin için yürürlük tarihi gerekli.');
  if (data.body?.includes(LEGAL_TODO_MARKER)) issues.push(`Onaylı metinde "${LEGAL_TODO_MARKER}" kalamaz.`);
  return issues;
}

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
  versions: { maxPerDoc: 50 },
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        // Body is localized: this checks the locale being saved (each locale is saved on its own).
        const issues = legalApprovalIssues({ ...(originalDoc as LegalData), ...(data as LegalData) });
        if (issues.length) throw userError(`Kaydedilemedi: ${issues.join(' ')}`);
        return data;
      },
    ],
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
      access: { update: ownerOnly },
      admin: {
        position: 'sidebar',
        description: { tr: 'Yalnızca sahip "Avukat onaylı" yapabilir.', en: 'Only the owner can approve.' },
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
