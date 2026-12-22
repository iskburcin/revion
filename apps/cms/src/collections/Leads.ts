import type { CollectionConfig } from 'payload';
import { canReadLeads, canUpdateLeads, hasRole, nobody } from '../access/roles';
import { doorSelect } from '../fields/common';
import { encryptedJson, encryptedText, encryptedTextarea } from '../fields/encrypted';
import { auditAfterChange, auditAfterDelete, auditLeadList, auditLeadRead } from '../hooks/audit';
import { deleteLeadFiles } from '../hooks/storage-cleanup';
import { leadRetentionHook } from '../lib/lead-retention';

/** KVKK evidence & provenance: set once by the intake service, never editable via API. */
const immutable = { update: () => false };

export const LEAD_STATUSES = ['new', 'contacted', 'survey_scheduled', 'quoted', 'won', 'lost', 'spam'] as const;

/**
 * Pre-registration / quote requests. Created ONLY through POST /api/lead-intake
 * (validated with the shared schemas); never via the generic REST create.
 * Contact PII is encrypted at rest; every single-lead read is audited.
 */
export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: { singular: { tr: 'Talep', en: 'Lead' }, plural: { tr: 'Talepler', en: 'Leads' } },
  admin: {
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'door', 'status', 'city', 'assignedTo', 'createdAt'],
    group: { tr: 'Talepler', en: 'Leads' },
    listSearchableFields: ['reference', 'city', 'company'],
  },
  access: {
    create: nobody,
    read: canReadLeads,
    update: canUpdateLeads,
    delete: ({ req }) => hasRole(req.user as never, 'owner'),
  },
  hooks: {
    beforeChange: [leadRetentionHook],
    afterChange: [auditAfterChange],
    afterRead: [auditLeadRead],
    afterOperation: [auditLeadList],
    beforeDelete: [deleteLeadFiles],
    afterDelete: [auditAfterDelete],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'reference', type: 'text', required: true, unique: true, index: true, access: immutable, admin: { readOnly: true }, label: { tr: 'Referans', en: 'Reference' } },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'new',
          index: true,
          label: { tr: 'Durum', en: 'Status' },
          options: LEAD_STATUSES.map((s) => ({
            value: s,
            label: {
              new: { tr: 'Yeni', en: 'New' },
              contacted: { tr: 'Arandı', en: 'Contacted' },
              survey_scheduled: { tr: 'Keşif planlandı', en: 'Survey scheduled' },
              quoted: { tr: 'Teklif verildi', en: 'Quoted' },
              won: { tr: 'Kazanıldı', en: 'Won' },
              lost: { tr: 'Kaybedildi', en: 'Lost' },
              spam: { tr: 'Spam', en: 'Spam' },
            }[s],
          })),
        },
      ],
    },
    { ...doorSelect(), access: immutable, admin: { readOnly: true } } as never,
    { name: 'assignedTo', type: 'relationship', relationTo: 'users', index: true, label: { tr: 'Atanan', en: 'Assigned to' } },
    {
      type: 'collapsible',
      label: { tr: 'İletişim (şifreli)', en: 'Contact (encrypted)' },
      fields: [
        ...encryptedText('fullName', { tr: 'Ad soyad', en: 'Full name' }),
        ...encryptedText('phone', { tr: 'Telefon', en: 'Phone' }, { blindIndexField: 'phoneHash' }),
        ...encryptedText('email', { tr: 'E-posta', en: 'E-mail' }, { blindIndexField: 'emailHash' }),
        { name: 'company', type: 'text', label: { tr: 'Firma', en: 'Company' } },
        { name: 'city', type: 'text', index: true, label: { tr: 'İl / ilçe', en: 'City' } },
        { name: 'preferredTime', type: 'text', label: { tr: 'Arama zamanı', en: 'Preferred call time' } },
      ],
    },
    {
      type: 'collapsible',
      label: { tr: 'Form yanıtları', en: 'Answers' },
      fields: [
        { name: 'answers', type: 'json', access: immutable, admin: { readOnly: true }, label: { tr: 'Yanıtlar', en: 'Answers' } },
        encryptedJson('privateAnswers', { tr: 'Serbest metin yanıtlar', en: 'Free-text answers' }),
        {
          name: 'files',
          type: 'join',
          collection: 'lead-files',
          on: 'lead',
          label: { tr: 'Dosyalar', en: 'Files' },
        },
      ],
    },
    encryptedTextarea('notes', { tr: 'İç notlar', en: 'Internal notes' }),
    {
      type: 'collapsible',
      label: { tr: 'Teknik', en: 'Technical' },
      admin: { initCollapsed: true },
      fields: [
        { name: 'formDefinition', type: 'relationship', relationTo: 'form-definitions', access: immutable, admin: { readOnly: true } },
        { name: 'schemaVersion', type: 'number', access: immutable, admin: { readOnly: true } },
        { name: 'locale', type: 'text', access: immutable, admin: { readOnly: true } },
        { name: 'clientFormId', type: 'text', unique: true, index: true, access: immutable, admin: { readOnly: true } },
        { name: 'consentKvkkAt', type: 'date', access: immutable, admin: { readOnly: true }, label: { tr: 'KVKK onay zamanı', en: 'KVKK consent at' } },
        { name: 'purgeAfter', type: 'date', index: true, access: immutable, admin: { readOnly: true }, label: { tr: 'Silinme tarihi', en: 'Purge after' } },
      ],
    },
  ],
};
