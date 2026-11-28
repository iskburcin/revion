import type { CollectionConfig } from 'payload';
import { isContentEditor } from '../access/roles';
import { doorSelect, seoGroup, slugField } from '../fields/common';
import { auditAfterChange } from '../hooks/audit';

/**
 * Guide articles. Body is Markdown (rendered by the site's safe renderer — no
 * raw HTML), localized per language with fallback to Turkish.
 * Drafts/versions give a review step before publishing (Q56/Q57).
 */
export const BlogPosts: CollectionConfig = {
  slug: 'blog-posts',
  labels: { singular: { tr: 'Blog yazısı', en: 'Blog post' }, plural: { tr: 'Blog / Rehber', en: 'Blog / Guides' } },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'doors', 'category', 'publishedAt', '_status'], group: { tr: 'İçerik', en: 'Content' } },
  access: {
    read: (args) => (isContentEditor(args) ? true : { _status: { equals: 'published' } }),
    create: isContentEditor,
    update: isContentEditor,
    delete: isContentEditor,
    readVersions: isContentEditor,
  },
  versions: { drafts: { autosave: { interval: 2000 } }, maxPerDoc: 30 },
  hooks: { afterChange: [auditAfterChange] },
  fields: [
    slugField(),
    { name: 'title', type: 'text', required: true, localized: true, label: { tr: 'Başlık', en: 'Title' } },
    { name: 'excerpt', type: 'textarea', required: true, localized: true, maxLength: 300, label: { tr: 'Özet', en: 'Excerpt' } },
    {
      name: 'body',
      type: 'textarea',
      required: true,
      localized: true,
      label: { tr: 'İçerik (Markdown)', en: 'Body (Markdown)' },
      admin: { rows: 24, description: { tr: '## başlık, - liste, **kalın**, [bağlantı](https://…)', en: '## heading, - list, **bold**, [link](https://…)' } },
    },
    doorSelect('doors', true),
    { name: 'category', type: 'text', required: true, localized: true, label: { tr: 'Kategori', en: 'Category' } },
    { name: 'tags', type: 'text', hasMany: true, label: { tr: 'Etiketler', en: 'Tags' } },
    { name: 'cover', type: 'upload', relationTo: 'media', label: { tr: 'Kapak görseli', en: 'Cover' } },
    { name: 'author', type: 'text', defaultValue: 'Revion Mühendislik', admin: { position: 'sidebar' } },
    { name: 'publishedAt', type: 'date', required: true, admin: { position: 'sidebar' } },
    { name: 'readingMinutes', type: 'number', min: 1, defaultValue: 4, admin: { position: 'sidebar' } },
    seoGroup,
  ],
};
