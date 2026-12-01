import type { CollectionConfig } from 'payload';
import { DOOR_IDS } from '@revion/schemas';
import { isContentEditor, publishedOrEditor } from '../access/roles';
import {
  cardArray,
  faqArray,
  iconField,
  orderField,
  publishedField,
  seoGroup,
  slugField,
} from '../fields/common';
import { auditAfterChange } from '../hooks/audit';
import { featuredRefs, sameDoorFilter } from '../fields/featured-refs';

/** The lobby doors (ADR-0006). Shape mirrors `doorSchema` in @revion/schemas. */
export const Doors: CollectionConfig = {
  slug: 'doors',
  labels: {
    singular: { tr: 'Kapı', en: 'Door' },
    plural: { tr: 'Kapılar (Lobi)', en: 'Doors (Lobby)' },
  },
  admin: {
    useAsTitle: 'label',
    defaultColumns: ['label', 'key', 'order', 'isPublished'],
    group: { tr: 'İçerik', en: 'Content' },
  },
  access: {
    read: publishedOrEditor,
    create: isContentEditor,
    update: isContentEditor,
    delete: isContentEditor,
  },
  versions: { maxPerDoc: 20 },
  hooks: { afterChange: [auditAfterChange] },
  fields: [
    {
      name: 'key',
      type: 'select',
      required: true,
      unique: true,
      options: [...DOOR_IDS],
      label: { tr: 'Sistem anahtarı', en: 'System key' },
      admin: { position: 'sidebar' },
    },
    slugField(),
    orderField,
    publishedField,
    iconField,
    {
      name: 'label',
      type: 'text',
      required: true,
      localized: true,
      label: { tr: 'Kapı adı', en: 'Label' },
    },
    {
      name: 'teaser',
      type: 'textarea',
      required: true,
      localized: true,
      label: { tr: 'Lobi kartı metni', en: 'Lobby teaser' },
    },
    {
      name: 'hero',
      type: 'group',
      label: { tr: 'Üst bölüm', en: 'Hero' },
      fields: [
        { name: 'title', type: 'text', required: true, localized: true },
        { name: 'subtitle', type: 'textarea', required: true, localized: true },
        { name: 'image', type: 'upload', relationTo: 'media' },
      ],
    },
    cardArray('problems', { tr: 'Sorunlar', en: 'Problems' }),
    cardArray('solutions', { tr: 'Çözümler', en: 'Solutions' }),
    {
      name: 'process',
      type: 'array',
      localized: true,
      label: { tr: 'Süreç adımları', en: 'Process steps' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'body', type: 'textarea', required: true },
      ],
    },
    faqArray(),
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'form-definitions',
      label: { tr: 'Ön analiz formu', en: 'Assessment form' },
    },
    featuredRefs('featured', {
      label: { tr: 'Öne çıkan projeler ve yazılar', en: 'Featured projects & posts' },
      maxRows: 6,
      filterOptions: sameDoorFilter,
      description: {
        tr: 'Bu kapı sayfasında gösterilecek projeler / blog yazıları (yalnızca bu kapıya etiketli içerik seçilebilir). Dil seçimi satır bazındadır.',
        en: 'Projects / posts shown on this door page (only items tagged with this door).',
      },
    }),
    seoGroup,
  ],
};
