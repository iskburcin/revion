import type { CollectionConfig } from 'payload';
import { isOwner, nobody } from '../access/roles';

/**
 * Append-only audit trail (KVKK accountability): who read/changed what and when.
 * No one can update or delete entries through the app; retention is handled by
 * a database job (data-model.md §3).
 */
export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  labels: { singular: { tr: 'Denetim kaydı', en: 'Audit log' }, plural: { tr: 'Denetim kayıtları', en: 'Audit logs' } },
  admin: {
    useAsTitle: 'action',
    defaultColumns: ['occurredAt', 'actor', 'action', 'entityType', 'entityId'],
    group: { tr: 'Yönetim', en: 'Admin' },
  },
  access: { read: isOwner, create: nobody, update: nobody, delete: nobody },
  timestamps: false,
  fields: [
    { name: 'occurredAt', type: 'date', required: true, index: true },
    { name: 'actor', type: 'relationship', relationTo: 'users', index: true },
    { name: 'action', type: 'text', required: true, index: true },
    { name: 'entityType', type: 'text', required: true, index: true },
    { name: 'entityId', type: 'text', index: true },
    /** Changed field NAMES only — values are never copied here (PII). */
    { name: 'changedFields', type: 'text', hasMany: true },
  ],
};
