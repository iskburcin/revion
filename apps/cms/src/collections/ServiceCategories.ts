import type { CollectionConfig } from 'payload';
import { isContentEditor, publishedOrEditor } from '../access/roles';
import { doorSelect, iconField, orderField, publishedField } from '../fields/common';
import { auditAfterChange } from '../hooks/audit';

/** Hierarchical service categories per door (e.g. Duvar → Kaplama sistemleri). */
export const ServiceCategories: CollectionConfig = {
  slug: 'service-categories',
  labels: { singular: { tr: 'Hizmet kategorisi', en: 'Service category' }, plural: { tr: 'Hizmet kategorileri', en: 'Service categories' } },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'door', 'parent', 'order'], group: { tr: 'İçerik', en: 'Content' } },
  access: { read: publishedOrEditor, create: isContentEditor, update: isContentEditor, delete: isContentEditor },
  hooks: { afterChange: [auditAfterChange] },
  fields: [
    doorSelect(),
    { name: 'slug', type: 'text', required: true, index: true },
    { name: 'parent', type: 'relationship', relationTo: 'service-categories', label: { tr: 'Üst kategori', en: 'Parent' } },
    orderField,
    publishedField,
    iconField,
    { name: 'title', type: 'text', required: true, localized: true, label: { tr: 'Başlık', en: 'Title' } },
    { name: 'description', type: 'textarea', localized: true, label: { tr: 'Açıklama', en: 'Description' } },
    { name: 'image', type: 'upload', relationTo: 'media' },
  ],
};
