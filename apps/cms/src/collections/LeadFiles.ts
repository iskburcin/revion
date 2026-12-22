import type { CollectionConfig } from 'payload';
import { canReadLeads, hasRole, nobody } from '../access/roles';
import { auditAfterDelete, auditList, auditRead } from '../hooks/audit';
import { deleteFileObject } from '../hooks/storage-cleanup';

/**
 * Customer uploads (private bucket). Records are created by the presign
 * endpoint and moved through quarantine → scan → clean by the scan job.
 * Downloads (TODO): signed GET URLs with Content-Disposition: attachment + audit entry.
 */
export const LeadFiles: CollectionConfig = {
  slug: 'lead-files',
  labels: { singular: { tr: 'Talep dosyası', en: 'Lead file' }, plural: { tr: 'Talep dosyaları', en: 'Lead files' } },
  admin: {
    useAsTitle: 'kind',
    defaultColumns: ['lead', 'kind', 'scanStatus', 'sizeBytes', 'createdAt'],
    group: { tr: 'Talepler', en: 'Leads' },
  },
  access: {
    create: nobody,
    read: (args) => {
      const leads = canReadLeads(args);
      if (leads === true) return true;
      if (leads === false) return false;
      // Field team: only files of leads assigned to them.
      return { 'lead.assignedTo': { equals: (args.req.user as { id?: unknown })?.id } };
    },
    update: nobody,
    delete: ({ req }) => hasRole(req.user as never, 'owner'),
  },
  hooks: { afterRead: [auditRead], afterOperation: [auditList], afterDelete: [deleteFileObject, auditAfterDelete] },
  fields: [
    { name: 'lead', type: 'relationship', relationTo: 'leads', index: true },
    { name: 'draftId', type: 'text', index: true, admin: { readOnly: true } },
    { name: 'policyId', type: 'text', admin: { readOnly: true } },
    { name: 'kind', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'mime', type: 'text', admin: { readOnly: true } },
    { name: 'bucket', type: 'text', required: true, admin: { readOnly: true, hidden: true } },
    { name: 'objectKey', type: 'text', required: true, unique: true, admin: { readOnly: true, hidden: true } },
    { name: 'declaredSize', type: 'number', admin: { readOnly: true } },
    { name: 'sizeBytes', type: 'number', admin: { readOnly: true } },
    { name: 'sha256', type: 'text', index: true, admin: { readOnly: true } },
    {
      name: 'scanStatus',
      type: 'select',
      required: true,
      defaultValue: 'awaiting_upload',
      index: true,
      options: ['awaiting_upload', 'pending', 'clean', 'infected', 'error'],
      admin: { readOnly: true },
      label: { tr: 'Tarama durumu', en: 'Scan status' },
    },
    { name: 'scannedAt', type: 'date', admin: { readOnly: true } },
  ],
};
