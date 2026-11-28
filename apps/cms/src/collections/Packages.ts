import type { CollectionConfig } from 'payload';
import { isContentEditor, publishedOrEditor } from '../access/roles';
import { doorSelect, orderField, publishedField } from '../fields/common';
import { auditAfterChange } from '../hooks/audit';

/** Service packages (e.g. Ekonomik / Optimum). Pricing display is a client decision (Q19–21). */
export const Packages: CollectionConfig = {
  slug: 'packages',
  labels: { singular: { tr: 'Paket', en: 'Package' }, plural: { tr: 'Paketler', en: 'Packages' } },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'door', 'priceDisplay', 'isPublished'], group: { tr: 'İçerik', en: 'Content' } },
  access: { read: publishedOrEditor, create: isContentEditor, update: isContentEditor, delete: isContentEditor },
  hooks: { afterChange: [auditAfterChange] },
  fields: [
    doorSelect(),
    { name: 'key', type: 'text', required: true, label: { tr: 'Anahtar', en: 'Key' } },
    orderField,
    publishedField,
    { name: 'name', type: 'text', required: true, localized: true, label: { tr: 'Paket adı', en: 'Name' } },
    { name: 'summary', type: 'textarea', required: true, localized: true, label: { tr: 'Özet', en: 'Summary' } },
    {
      type: 'row',
      fields: [
        { name: 'durationMin', type: 'number', required: true, min: 1, label: { tr: 'Süre (min gün)', en: 'Min days' } },
        { name: 'durationMax', type: 'number', required: true, min: 1, label: { tr: 'Süre (max gün)', en: 'Max days' } },
        { name: 'warrantyMonths', type: 'number', min: 0, label: { tr: 'Garanti (ay)', en: 'Warranty (months)' } },
      ],
    },
    {
      name: 'features',
      type: 'array',
      localized: true,
      minRows: 1,
      label: { tr: 'Özellikler', en: 'Features' },
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    { name: 'highlighted', type: 'checkbox', defaultValue: false, label: { tr: 'Önerilen olarak vurgula', en: 'Highlight' } },
    {
      name: 'priceDisplay',
      type: 'select',
      defaultValue: 'hidden',
      label: { tr: 'Fiyat gösterimi', en: 'Price display' },
      options: [
        { value: 'hidden', label: { tr: 'Gösterme (keşif sonrası)', en: 'Hidden' } },
        { value: 'from', label: { tr: '"…’den başlayan"', en: 'From' } },
        { value: 'exact', label: { tr: 'Net fiyat', en: 'Exact' } },
      ],
    },
    {
      name: 'priceFrom',
      type: 'number',
      min: 0,
      label: { tr: 'Fiyat (TL)', en: 'Price (TRY)' },
      admin: { condition: (data) => data?.priceDisplay !== 'hidden' },
    },
  ],
};
