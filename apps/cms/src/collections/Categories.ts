import type { CollectionConfig, Where } from 'payload';
import { CATEGORY_SCOPES } from '@revion/schemas';
import { isContentEditor, publishedOrEditor } from '../access/roles';
import { orderField, publishedField } from '../fields/common';
import { auditAfterChange, auditAfterDelete } from '../hooks/audit';
import { scopesCompatible } from '../lib/content-lint';
import { userError } from '../lib/user-error';

type Cat = {
  id: string | number;
  scope?: string;
  parent?: string | number | { id: string | number } | null;
};
const idOf = (v: Cat['parent']) => (v && typeof v === 'object' ? v.id : v) ?? null;

/** Shared taxonomy for blog posts and portfolio projects (08-cms-content-model.md §8.2). */
export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: {
    singular: { tr: 'Kategori', en: 'Category' },
    plural: { tr: 'Kategoriler', en: 'Categories' },
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'scope', 'parent', 'order', 'isPublished'],
    group: { tr: 'İçerik', en: 'Content' },
    description: {
      tr: 'Blog yazıları ve projeler için ortak kategoriler. En fazla 2 seviye.',
      en: 'Shared categories for posts and projects. Max 2 levels.',
    },
  },
  access: {
    read: publishedOrEditor,
    create: isContentEditor,
    update: isContentEditor,
    delete: isContentEditor,
  },
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        const parentId = idOf(data.parent as Cat['parent']);
        if (!parentId) return data;
        const selfId = (originalDoc as Cat | undefined)?.id;
        if (selfId !== undefined && String(parentId) === String(selfId))
          throw userError('Kategori kendi üst kategorisi olamaz.');
        const parent = (await req.payload.findByID({
          collection: 'categories',
          id: parentId,
          depth: 0,
          overrideAccess: true,
          req,
        })) as unknown as Cat;
        // Max depth 2: the parent must be a top-level category (this also rules out cycles).
        if (idOf(parent.parent))
          throw userError('En fazla 2 seviye: üst kategori de bir alt kategori olamaz.');
        if (!scopesCompatible(parent.scope, data.scope as string))
          throw userError('Alt kategorinin kullanım alanı üst kategoriyle uyumlu olmalı.');
        return data;
      },
    ],
    afterChange: [auditAfterChange],
    afterDelete: [auditAfterDelete],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
      label: { tr: 'Ad', en: 'Name' },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      localized: true,
      index: true,
      label: { tr: 'URL (slug)', en: 'Slug' },
      validate: (value: unknown) =>
        typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
          ? true
          : 'Küçük harf, rakam ve tire kullanın (ör. ses-yalitimi)',
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      label: { tr: 'Açıklama', en: 'Description' },
    },
    {
      name: 'scope',
      type: 'select',
      required: true,
      index: true,
      defaultValue: 'both',
      label: { tr: 'Kullanım alanı', en: 'Scope' },
      options: CATEGORY_SCOPES.map((value) => ({
        value,
        label: {
          blog: { tr: 'Blog', en: 'Blog' },
          project: { tr: 'Projeler', en: 'Projects' },
          both: { tr: 'İkisi de', en: 'Both' },
        }[value],
      })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'categories',
      label: { tr: 'Üst kategori', en: 'Parent' },
      filterOptions: ({ id }): Where =>
        id
          ? { and: [{ parent: { exists: false } }, { id: { not_equals: id } }] }
          : { parent: { exists: false } },
      admin: { position: 'sidebar' },
    },
    orderField,
    publishedField,
  ],
};
