import type { Field } from 'payload';
import { DOOR_IDS } from '@revion/schemas';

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
      : 'Küçük harf, rakam ve tire kullanın (ör. ev-konut)',
  admin: { position: 'sidebar' },
});

export const doorSelect = (name = 'door', hasMany = false): Field => ({
  name,
  type: 'select',
  hasMany,
  required: true,
  label: { tr: 'Kapı (hedef kitle)', en: 'Door (audience)' },
  options: DOOR_IDS.map((id) => ({
    value: id,
    label: {
      homeowners: { tr: 'Ev & Konut', en: 'Home & Residential' },
      mechanical: { tr: 'Mekanik & Endüstriyel', en: 'Mechanical & Industrial' },
      projects: { tr: 'İnşaat Aşaması & Projeler', en: 'Construction Stage & Projects' },
      engineering: { tr: 'Stüdyo & Sinema', en: 'Studio & Cinema' },
      commercial: { tr: 'Ticari & Büyük Mekânlar', en: 'Commercial & Large Venues' },
    }[id],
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
