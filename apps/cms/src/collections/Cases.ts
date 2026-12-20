import type { CollectionConfig } from 'payload';
import { CASE_KINDS } from '@zarf/schemas';
import { isContentEditor, publishedOrEditor } from '../access/roles';
import { doorSelect, orderField, publishedField, slugField } from '../fields/common';
import { auditAfterChange, auditAfterDelete } from '../hooks/audit';
import { findContactData } from '../lib/content-lint';
import { userError } from '../lib/user-error';

/**
 * Case cards: problem → application → result (brand doc §5.6, plan Ç6; ADR-0021).
 * Mirrors `caseScenarioSchema`. "Örnek senaryo" cards are typical examples and are never
 * presented as client projects; a "Vaka analizi" needs the client's permission on record.
 * No client names, addresses or phone numbers in the texts (KVKK).
 */

interface CaseData {
  isPublished?: boolean;
  kind?: string;
  permissionConfirmed?: boolean;
  title?: string;
  problem?: string;
  application?: string;
  result?: string;
}

/** Turkish messages for the editor (same rules as the shared schema, plus the contact-data lint). */
export function casePublishIssues(data: CaseData): string[] {
  const issues: string[] = [];
  if (data.kind === 'real' && !data.permissionConfirmed)
    issues.push('Gerçek vaka için müşterinin yayın izni işaretlenmeli.');
  const leaking = findContactData({
    Başlık: data.title,
    Sorun: data.problem,
    Uygulama: data.application,
    Sonuç: data.result,
  });
  if (leaking.length) issues.push(`Telefon / e-posta yayınlanamaz: ${leaking.join(', ')}.`);
  return issues;
}

export const Cases: CollectionConfig = {
  slug: 'cases',
  labels: {
    singular: { tr: 'Uygulama senaryosu', en: 'Case' },
    plural: { tr: 'Uygulama senaryoları ve vakalar', en: 'Cases' },
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'door', 'order', 'isPublished'],
    group: { tr: 'İçerik', en: 'Content' },
  },
  access: {
    read: publishedOrEditor,
    create: isContentEditor,
    update: isContentEditor,
    delete: isContentEditor,
    readVersions: isContentEditor,
  },
  versions: { maxPerDoc: 20 },
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        const merged = { ...(originalDoc as CaseData), ...(data as CaseData) };
        if (!merged.isPublished) return data;
        const issues = casePublishIssues(merged);
        if (issues.length) throw userError(`Yayınlanamadı: ${issues.join(' ')}`);
        return data;
      },
    ],
    afterChange: [auditAfterChange],
    afterDelete: [auditAfterDelete],
  },
  fields: [
    slugField(),
    orderField,
    publishedField,
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'illustrative',
      options: CASE_KINDS.map((value) => ({
        value,
        label: {
          illustrative: { tr: 'Örnek uygulama senaryosu', en: 'Illustrative scenario' },
          real: { tr: 'Vaka analizi (gerçek, izinli proje)', en: 'Case study (real, permitted project)' },
        }[value],
      })),
      label: { tr: 'Tür', en: 'Kind' },
      admin: { position: 'sidebar' },
    },
    doorSelect('door'),
    {
      name: 'permissionConfirmed',
      type: 'checkbox',
      defaultValue: false,
      label: { tr: 'Müşterinin yayın izni alındı', en: 'Client permission recorded' },
      admin: {
        position: 'sidebar',
        condition: (data) => data?.kind === 'real',
      },
    },
    { name: 'title', type: 'text', required: true, localized: true, label: { tr: 'Başlık', en: 'Title' } },
    { name: 'problem', type: 'textarea', required: true, localized: true, label: { tr: 'Sorun', en: 'Problem' } },
    { name: 'application', type: 'textarea', required: true, localized: true, label: { tr: 'Uygulama', en: 'Application' } },
    {
      name: 'result',
      type: 'textarea',
      required: true,
      localized: true,
      label: { tr: 'Sonuç', en: 'Result' },
      admin: {
        description: {
          tr: 'Garantili dB ya da kesin sonuç yazmayın; ölçülmemiş rakam kullanmayın.',
          en: 'No guaranteed dB figures or unmeasured numbers.',
        },
      },
    },
    { name: 'image', type: 'upload', relationTo: 'media', label: { tr: 'Görsel', en: 'Image' } },
  ],
};
