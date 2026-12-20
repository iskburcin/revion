import type { Field } from 'payload';
import { DOOR_IDS, type DoorId } from '@zarf/schemas';

/** Reusable field definitions (DRY across collections). */

export const slugField = (name = 'slug'): Field => ({
  name,
  type: 'text',
  required: true,
  unique: true,
  index: true,
  label: { tr: 'URL (slug)', en: 'Slug' },
  validate: (value: unknown) =>
    typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
      ? true
      : 'Küçük harf, rakam ve tire kullanın (ör. yapi-akustigi)',
  admin: { position: 'sidebar' },
});

/** Admin labels of the three service doors (ADR-0021). */
export const DOOR_LABELS: Record<DoorId, { tr: string; en: string }> = {
  mechanical: { tr: 'Mekanik ve Endüstriyel Akustik', en: 'Mechanical and Industrial Acoustics' },
  building: { tr: 'Yapı Akustiği ve Ses Yalıtımı', en: 'Building Acoustics and Sound Insulation' },
  commercial: { tr: 'Ticari ve Özel Mekân Akustiği', en: 'Commercial and Special-Space Acoustics' },
};

export const doorSelect = (name = 'door', hasMany = false): Field => ({
  name,
  type: 'select',
  hasMany,
  required: true,
  label: { tr: 'Kapı (hedef kitle)', en: 'Door (audience)' },
  options: DOOR_IDS.map((id) => ({
    value: id,
    label: DOOR_LABELS[id],
  })),
});

export const publishedField: Field = {
  name: 'isPublished',
  type: 'checkbox',
  defaultValue: false,
  index: true,
  label: { tr: 'Yayında', en: 'Published' },
  admin: { position: 'sidebar' },
};

export const orderField: Field = {
  name: 'order',
  type: 'number',
  defaultValue: 0,
  label: { tr: 'Sıra', en: 'Order' },
  admin: { position: 'sidebar' },
};

/** Icon names map to the website's icon registry (apps/web/src/components/ui/icon.tsx). */
export const iconField: Field = {
  name: 'icon',
  type: 'text',
  label: { tr: 'İkon adı', en: 'Icon name' },
  admin: { description: { tr: 'ör. home, factory, brick-wall', en: 'e.g. home, factory, brick-wall' } },
};

/** Title + summary card used for problems/solutions lists. */
export const cardArray = (name: string, label: { tr: string; en: string }): Field => ({
  name,
  type: 'array',
  label,
  localized: true,
  fields: [
    { name: 'key', type: 'text', required: true, label: { tr: 'Anahtar', en: 'Key' } },
    iconField,
    { name: 'title', type: 'text', required: true, label: { tr: 'Başlık', en: 'Title' } },
    { name: 'summary', type: 'textarea', required: true, label: { tr: 'Özet', en: 'Summary' } },
  ],
});

/** Localized question/answer list (accordion + FAQPage on the site). */
export const faqArray = (name = 'faqs'): Field => ({
  name,
  type: 'array',
  localized: true,
  label: { tr: 'Sıkça sorulan sorular', en: 'FAQ' },
  fields: [
    { name: 'question', type: 'text', required: true, label: { tr: 'Soru', en: 'Question' } },
    { name: 'answer', type: 'textarea', required: true, label: { tr: 'Cevap', en: 'Answer' } },
  ],
});

export const seoGroup: Field = {
  name: 'seo',
  type: 'group',
  label: 'SEO',
  fields: [
    { name: 'title', type: 'text', localized: true, maxLength: 70 },
    { name: 'description', type: 'textarea', localized: true, maxLength: 160 },
  ],
};
