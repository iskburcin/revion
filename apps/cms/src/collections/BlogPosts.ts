import type { CollectionConfig } from 'payload';
import { isContentEditor } from '../access/roles';
import { doorSelect, seoGroup, slugField } from '../fields/common';
import { BLOG_TEMPLATES } from '@zarf/schemas';
import { auditAfterChange, auditAfterDelete } from '../hooks/audit';
import { guardReferencedDelete } from '../hooks/reference-guard';

/**
 * Knowledge-centre articles (`/bilgi-merkezi/<slug>/`, ADR-0026). The slug `blog-posts` and
 * the fields are unchanged, so there is no migration. Body is Markdown (rendered by the site's safe renderer — no
 * raw HTML), localized per language with fallback to Turkish.
 * Drafts/versions give a review step before publishing (Q56/Q57).
 */
export const BlogPosts: CollectionConfig = {
  slug: 'blog-posts',
  labels: {
    singular: { tr: 'Bilgi Merkezi yazısı', en: 'Knowledge-centre article' },
    plural: { tr: 'Bilgi Merkezi yazıları', en: 'Knowledge-centre articles' },
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'doors', 'categories', 'template', 'publishedAt', '_status'],
    group: { tr: 'İçerik', en: 'Content' },
  },
  access: {
    read: (args) => (isContentEditor(args) ? true : { _status: { equals: 'published' } }),
    create: isContentEditor,
    update: isContentEditor,
    delete: isContentEditor,
    readVersions: isContentEditor,
  },
  versions: { drafts: { autosave: { interval: 2000 } }, maxPerDoc: 30 },
  hooks: {
    beforeDelete: [guardReferencedDelete('blog-posts')],
    afterChange: [auditAfterChange],
    afterDelete: [auditAfterDelete],
  },
  fields: [
    slugField(),
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
      label: { tr: 'Başlık', en: 'Title' },
    },
    {
      name: 'excerpt',
      type: 'textarea',
      required: true,
      localized: true,
      maxLength: 300,
      label: { tr: 'Özet', en: 'Excerpt' },
    },
    {
      name: 'body',
      type: 'textarea',
      required: true,
      localized: true,
      label: { tr: 'İçerik (Markdown)', en: 'Body (Markdown)' },
      admin: {
        rows: 24,
        description: {
          tr: '## başlık {#kalici-baglanti}, - liste, | tablo |, **kalın**, [bağlantı](/yapi-akustigi/)',
          en: '## heading {#anchor}, - list, | table |, **bold**, [link](/yapi-akustigi/)',
        },
      },
    },
    doorSelect('doors', true),
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      label: { tr: 'Kategoriler', en: 'Categories' },
      filterOptions: { scope: { in: ['blog', 'both'] } },
    },
    {
      // Legacy free-text category, kept for one release while the site switches to `categories` (§8.4).
      name: 'category',
      type: 'text',
      localized: true,
      label: { tr: 'Kategori (eski)', en: 'Category (legacy)' },
      admin: {
        position: 'sidebar',
        description: {
          tr: 'Yerine "Kategoriler" alanını kullanın.',
          en: 'Use "Categories" instead.',
        },
      },
    },
    { name: 'tags', type: 'text', hasMany: true, label: { tr: 'Etiketler', en: 'Tags' } },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      label: { tr: 'Kapak görseli', en: 'Cover' },
    },
    {
      name: 'template',
      type: 'select',
      required: true,
      defaultValue: 'standard',
      label: { tr: 'Sayfa şablonu', en: 'Template' },
      options: BLOG_TEMPLATES.map((value) => ({
        value,
        label: {
          standard: { tr: 'Standart yazı', en: 'Standard' },
          guide: { tr: 'Rehber (içindekiler + adımlar)', en: 'Guide' },
        }[value],
      })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'author',
      type: 'text',
      defaultValue: 'ZARF Akustik',
      admin: { position: 'sidebar' },
    },
    { name: 'publishedAt', type: 'date', required: true, admin: { position: 'sidebar' } },
    {
      name: 'readingMinutes',
      type: 'number',
      min: 1,
      defaultValue: 4,
      admin: { position: 'sidebar' },
    },
    seoGroup,
  ],
};
