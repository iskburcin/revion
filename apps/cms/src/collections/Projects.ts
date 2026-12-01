import type { CollectionConfig, FieldAccess } from 'payload';
import { PROJECT_TEMPLATES, TR_PROVINCE_OPTIONS } from '@revion/schemas';
import { hasRole, isContentEditor } from '../access/roles';
import { doorSelect, seoGroup } from '../fields/common';
import { auditAfterChange, auditAfterDelete } from '../hooks/audit';
import { guardReferencedDelete } from '../hooks/reference-guard';
import { findContactData } from '../lib/content-lint';
import { userError } from '../lib/user-error';

/**
 * Portfolio projects (08-cms-content-model.md §8.3). Images are shared across
 * languages; texts and captions are translated. Location is city (+ optional
 * district) and year only — never an address or exact date (KVKK, §8.8).
 */

const editorsOnly: FieldAccess = ({ req }) => hasRole(req.user as never, 'owner', 'editor');
const slugValidate = (value: unknown) =>
  typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
    ? true
    : 'Küçük harf, rakam ve tire kullanın (ör. otel-mekanik-oda)';

type Img = { image?: unknown; caption?: string; before?: unknown; after?: unknown };
type ProjectData = {
  _status?: string;
  title?: string;
  summary?: string;
  body?: string;
  cover?: unknown;
  template?: string;
  gallery?: Img[];
  beforeAfter?: Img[];
  publishedAt?: string;
  consent?: { basis?: string; recordRef?: string; recordedAt?: string };
};

/** Publish-time rules; drafts may be incomplete. Returns Turkish messages for the editor. */
export function projectPublishIssues(data: ProjectData): string[] {
  const issues: string[] = [];
  if (!data.cover) issues.push('Kapak görseli gerekli.');
  if (!data.publishedAt) issues.push('Yayın tarihi gerekli.');
  if (data.template === 'gallery-first' && (data.gallery?.length ?? 0) < 3)
    issues.push('"Galeri öncelikli" şablon en az 3 görsel ister.');
  if (data.template === 'before-after' && (data.beforeAfter?.length ?? 0) < 1)
    issues.push('"Önce / sonra" şablonu en az 1 görsel çifti ister.');
  if (!data.consent?.basis) issues.push('KVKK: "Kişisel veri durumu" seçilmeli.');
  if (
    data.consent?.basis === 'written-consent' &&
    (!data.consent.recordRef || !data.consent.recordedAt)
  )
    issues.push('KVKK: yazılı onay için belge referansı ve tarih gerekli.');
  const texts: Record<string, unknown> = {
    Başlık: data.title,
    Özet: data.summary,
    İçerik: data.body,
  };
  data.gallery?.forEach((g, i) => (texts[`Galeri ${i + 1} açıklaması`] = g.caption));
  data.beforeAfter?.forEach((g, i) => (texts[`Önce/sonra ${i + 1} açıklaması`] = g.caption));
  const leaking = findContactData(texts);
  if (leaking.length) issues.push(`Telefon / e-posta yayınlanamaz: ${leaking.join(', ')}.`);
  return issues;
}

const currentYear = () => new Date().getFullYear();

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: {
    singular: { tr: 'Proje', en: 'Project' },
    plural: { tr: 'Projeler (Portfolyo)', en: 'Projects (Portfolio)' },
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'doors', 'template', 'year', 'publishedAt', '_status'],
    group: { tr: 'İçerik', en: 'Content' },
    description: {
      tr: 'Tamamlanan işler. Görseller tüm dillerde ortaktır; başlık, metin ve açıklamalar dile göre girilir.',
      en: 'Completed work.',
    },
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
    beforeChange: [
      ({ data }) => {
        if ((data as ProjectData)._status !== 'published') return data;
        const issues = projectPublishIssues(data as ProjectData);
        if (issues.length) throw userError(`Yayınlanamadı: ${issues.join(' ')}`);
        return data;
      },
    ],
    beforeDelete: [guardReferencedDelete('projects')],
    afterChange: [auditAfterChange],
    afterDelete: [auditAfterDelete],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: { tr: 'İçerik', en: 'Content' },
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              localized: true,
              label: { tr: 'Başlık', en: 'Title' },
            },
            {
              name: 'summary',
              type: 'textarea',
              required: true,
              localized: true,
              maxLength: 300,
              label: { tr: 'Kısa özet (kart)', en: 'Summary (card)' },
            },
            {
              name: 'body',
              type: 'textarea',
              localized: true,
              label: { tr: 'Proje hikâyesi (Markdown)', en: 'Story (Markdown)' },
              admin: {
                rows: 18,
                description: {
                  tr: 'Sorun → çözüm → sonuç. ## başlık, - liste, **kalın**',
                  en: 'Problem → solution → result.',
                },
              },
            },
          ],
        },
        {
          label: { tr: 'Görseller', en: 'Images' },
          fields: [
            {
              name: 'cover',
              type: 'upload',
              relationTo: 'media',
              label: { tr: 'Kapak görseli', en: 'Cover' },
            },
            {
              name: 'gallery',
              type: 'array',
              dbName: 'projects_gallery',
              label: { tr: 'Galeri', en: 'Gallery' },
              labels: {
                singular: { tr: 'Görsel', en: 'Image' },
                plural: { tr: 'Görseller', en: 'Images' },
              },
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  required: true,
                  label: { tr: 'Görsel', en: 'Image' },
                },
                {
                  name: 'caption',
                  type: 'text',
                  localized: true,
                  label: { tr: 'Açıklama', en: 'Caption' },
                },
              ],
            },
            {
              name: 'beforeAfter',
              type: 'array',
              dbName: 'projects_before_after',
              label: { tr: 'Önce / sonra', en: 'Before / after' },
              labels: {
                singular: { tr: 'Görsel çifti', en: 'Pair' },
                plural: { tr: 'Görsel çiftleri', en: 'Pairs' },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'before',
                      type: 'upload',
                      relationTo: 'media',
                      required: true,
                      label: { tr: 'Önce', en: 'Before' },
                      admin: { width: '50%' },
                    },
                    {
                      name: 'after',
                      type: 'upload',
                      relationTo: 'media',
                      required: true,
                      label: { tr: 'Sonra', en: 'After' },
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'caption',
                  type: 'text',
                  localized: true,
                  label: { tr: 'Açıklama', en: 'Caption' },
                },
              ],
            },
          ],
        },
        {
          label: { tr: 'Künye', en: 'Details' },
          fields: [
            doorSelect('doors', true),
            {
              name: 'categories',
              type: 'relationship',
              relationTo: 'categories',
              hasMany: true,
              label: { tr: 'Kategoriler', en: 'Categories' },
              filterOptions: { scope: { in: ['project', 'both'] } },
            },
            {
              name: 'location',
              type: 'group',
              label: { tr: 'Konum', en: 'Location' },
              admin: {
                description: {
                  tr: 'Yalnızca il ve (isteğe bağlı) ilçe. Adres, bina adı veya koordinat yazmayın.',
                  en: 'Province and optional district only.',
                },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'city',
                      type: 'select',
                      options: TR_PROVINCE_OPTIONS,
                      label: { tr: 'İl', en: 'Province' },
                      admin: { width: '50%' },
                    },
                    {
                      name: 'district',
                      type: 'text',
                      maxLength: 60,
                      label: { tr: 'İlçe', en: 'District' },
                      admin: {
                        width: '50%',
                        description: {
                          tr: 'Ev projelerinde boş bırakmanız önerilir.',
                          en: 'Recommended empty for homes.',
                        },
                      },
                    },
                  ],
                },
              ],
            },
            {
              name: 'year',
              type: 'number',
              label: { tr: 'Yıl', en: 'Year' },
              validate: (v: unknown) =>
                v == null ||
                (Number.isInteger(v) && (v as number) >= 1990 && (v as number) <= currentYear() + 1)
                  ? true
                  : `1990 – ${currentYear() + 1} arası bir yıl girin.`,
            },
            {
              name: 'consent',
              type: 'group',
              label: { tr: 'KVKK — kişisel veri durumu', en: 'KVKK — personal data' },
              // Never exposed by the public API.
              access: { read: editorsOnly },
              admin: {
                description: {
                  tr: 'Müşteri adı, adres veya tanınabilir ev fotoğrafı varsa yazılı onay zorunludur. İmzalı belge panele yüklenmez; yalnızca referansı yazılır.',
                  en: 'Customer names, addresses or recognisable home photos require written consent.',
                },
              },
              fields: [
                {
                  name: 'basis',
                  type: 'select',
                  label: { tr: 'Durum', en: 'Basis' },
                  options: [
                    {
                      value: 'no-personal-data',
                      label: { tr: 'Kişisel veri içermiyor', en: 'No personal data' },
                    },
                    {
                      value: 'written-consent',
                      label: { tr: 'Müşterinin yazılı onayı var', en: 'Written consent' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'recordRef',
                      type: 'text',
                      label: { tr: 'Onay belgesi referansı', en: 'Consent record ref' },
                      admin: { width: '50%' },
                    },
                    {
                      name: 'recordedAt',
                      type: 'date',
                      label: { tr: 'Onay tarihi', en: 'Consent date' },
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        { label: 'SEO', fields: [seoGroup] },
      ],
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      localized: true,
      index: true,
      label: { tr: 'URL (slug)', en: 'Slug' },
      validate: slugValidate,
      admin: { position: 'sidebar' },
    },
    {
      name: 'template',
      type: 'select',
      required: true,
      defaultValue: 'story',
      label: { tr: 'Sayfa şablonu', en: 'Template' },
      options: PROJECT_TEMPLATES.map((value) => ({
        value,
        label: {
          'gallery-first': { tr: 'Galeri öncelikli', en: 'Gallery first' },
          story: { tr: 'Hikâye (metin öncelikli)', en: 'Story' },
          'before-after': { tr: 'Önce / sonra', en: 'Before / after' },
        }[value],
      })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      type: 'date',
      index: true,
      label: { tr: 'Yayın tarihi', en: 'Published at' },
      admin: { position: 'sidebar' },
    },
  ],
};
