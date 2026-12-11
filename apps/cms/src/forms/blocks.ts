import type { Block, Field } from 'payload';
import { OPTION_VALUE_RE } from '@revion/schemas';
import { UPLOAD_POLICIES } from '@revion/storage';

/**
 * Question types of the visual form builder (08-cms-content-model.md §8.6).
 * Each block compiles to one FieldDefinition (see to-form-definition.ts).
 */

const QUESTION_LABEL = '/components/admin/form-builder/RowLabels#QuestionRowLabel';
const IDENT = /^[a-zA-Z][a-zA-Z0-9_]*$/;
const identValidate = (value: unknown) =>
  typeof value === 'string' && IDENT.test(value)
    ? true
    : 'Harfle başlayan, yalnızca harf/rakam/_ içeren bir anahtar girin (ör. noiseType).';
/** Option values may also use `-` (shared vocabulary keys such as light-steel, ADR-0018). */
const optionValueValidate = (value: unknown) =>
  typeof value === 'string' && OPTION_VALUE_RE.test(value)
    ? true
    : 'Harfle başlayan, yalnızca harf/rakam/_/- içeren bir değer girin (ör. light-steel).';

export const keyField = (label = { tr: 'Anahtar', en: 'Key' }): Field => ({
  name: 'key',
  type: 'text',
  required: true,
  label,
  validate: identValidate,
  admin: {
    width: '33%',
    description: {
      tr: 'Raporlarda kullanılan sabit ad. Form kilitlenince değişmez.',
      en: 'Stable identifier used in reports.',
    },
  },
});

const guideGroup: Field = {
  name: 'guide',
  type: 'group',
  label: { tr: 'Bilgi kutusu ("Nasıl anlarım?")', en: 'Info box' },
  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      label: { tr: 'Bilgi kutusu göster', en: 'Show info box' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'title',
          type: 'text',
          localized: true,
          label: { tr: 'Başlık', en: 'Title' },
          admin: { width: '50%', condition: (_d, s) => Boolean(s?.enabled) },
        },
        {
          name: 'blog',
          type: 'relationship',
          relationTo: 'blog-posts',
          label: { tr: '"Devamını oku" blog yazısı', en: 'Read-more post' },
          admin: { width: '50%', condition: (_d, s) => Boolean(s?.enabled) },
        },
      ],
    },
    {
      name: 'body',
      type: 'textarea',
      localized: true,
      label: { tr: 'Metin', en: 'Text' },
      admin: { condition: (_d, s) => Boolean(s?.enabled) },
    },
  ],
};

const common = (piiDefault = false, piiLocked = false): Field[] => [
  {
    type: 'row',
    fields: [
      keyField(),
      {
        name: 'label',
        type: 'text',
        required: true,
        localized: true,
        label: { tr: 'Soru', en: 'Question' },
        admin: { width: '67%' },
      },
    ],
  },
  { name: 'help', type: 'text', localized: true, label: { tr: 'Yardım metni', en: 'Help text' } },
  {
    type: 'row',
    fields: [
      {
        name: 'required',
        type: 'checkbox',
        defaultValue: false,
        label: { tr: 'Zorunlu', en: 'Required' },
        admin: { width: '50%' },
      },
      {
        name: 'pii',
        type: 'checkbox',
        defaultValue: piiDefault,
        label: { tr: 'Kişisel veri (şifreli saklanır)', en: 'Personal data (encrypted)' },
        admin: { width: '50%', readOnly: piiLocked },
      },
    ],
  },
  guideGroup,
];

const placeholder: Field = {
  name: 'placeholder',
  type: 'text',
  localized: true,
  label: { tr: 'Örnek metin (placeholder)', en: 'Placeholder' },
};

export const FORM_BLOCKS: Block[] = [
  {
    slug: 'fdChoice',
    dbName: 'fd_choice',
    admin: { components: { Label: QUESTION_LABEL } },
    labels: {
      singular: { tr: 'Seçenekli soru', en: 'Choice' },
      plural: { tr: 'Seçenekli sorular', en: 'Choices' },
    },
    fields: [
      ...common(),
      {
        name: 'multiple',
        type: 'checkbox',
        defaultValue: false,
        label: { tr: 'Birden fazla seçilebilir', en: 'Multiple answers' },
      },
      {
        name: 'options',
        type: 'array',
        dbName: 'fd_choice_opts',
        minRows: 2,
        label: { tr: 'Seçenekler', en: 'Options' },
        labels: {
          singular: { tr: 'Seçenek', en: 'Option' },
          plural: { tr: 'Seçenekler', en: 'Options' },
        },
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'value',
                type: 'text',
                required: true,
                validate: optionValueValidate,
                label: { tr: 'Değer (anahtar)', en: 'Value' },
                admin: { width: '30%' },
              },
              {
                name: 'label',
                type: 'text',
                required: true,
                localized: true,
                label: { tr: 'Etiket', en: 'Label' },
                admin: { width: '45%' },
              },
              {
                name: 'icon',
                type: 'text',
                label: { tr: 'İkon', en: 'Icon' },
                admin: { width: '25%' },
              },
            ],
          },
          { name: 'hint', type: 'text', localized: true, label: { tr: 'Kısa ipucu', en: 'Hint' } },
        ],
      },
    ],
  },
  {
    slug: 'fdText',
    dbName: 'fd_text',
    admin: { components: { Label: QUESTION_LABEL } },
    labels: {
      singular: { tr: 'Metin sorusu', en: 'Text' },
      plural: { tr: 'Metin soruları', en: 'Texts' },
    },
    fields: [
      ...common(true),
      {
        type: 'row',
        fields: [
          {
            name: 'variant',
            type: 'select',
            defaultValue: 'text',
            options: [
              { value: 'text', label: { tr: 'Tek satır', en: 'Single line' } },
              { value: 'textarea', label: { tr: 'Çok satır', en: 'Multi-line' } },
            ],
            label: { tr: 'Biçim', en: 'Variant' },
            admin: { width: '50%' },
          },
          {
            name: 'maxLength',
            type: 'number',
            min: 1,
            max: 5000,
            defaultValue: 500,
            label: { tr: 'En fazla karakter', en: 'Max length' },
            admin: { width: '50%' },
          },
        ],
      },
      placeholder,
    ],
  },
  {
    slug: 'fdNumber',
    dbName: 'fd_number',
    admin: { components: { Label: QUESTION_LABEL } },
    labels: {
      singular: { tr: 'Sayı sorusu', en: 'Number' },
      plural: { tr: 'Sayı soruları', en: 'Numbers' },
    },
    fields: [
      ...common(),
      {
        type: 'row',
        fields: [
          {
            name: 'min',
            type: 'number',
            defaultValue: 0,
            label: { tr: 'En az', en: 'Min' },
            admin: { width: '33%' },
          },
          {
            name: 'max',
            type: 'number',
            defaultValue: 1_000_000,
            label: { tr: 'En çok', en: 'Max' },
            admin: { width: '33%' },
          },
          {
            name: 'unit',
            type: 'text',
            label: { tr: 'Birim (ör. m²)', en: 'Unit' },
            admin: { width: '34%' },
          },
        ],
      },
    ],
  },
  {
    slug: 'fdContact',
    dbName: 'fd_contact',
    admin: { components: { Label: QUESTION_LABEL } },
    labels: {
      singular: { tr: 'İletişim bilgisi', en: 'Contact' },
      plural: { tr: 'İletişim bilgileri', en: 'Contacts' },
    },
    fields: [
      ...common(true, true),
      {
        name: 'variant',
        type: 'select',
        defaultValue: 'email',
        options: [
          { value: 'email', label: { tr: 'E-posta', en: 'E-mail' } },
          { value: 'tel', label: { tr: 'Telefon', en: 'Phone' } },
        ],
        label: { tr: 'Tür', en: 'Type' },
      },
      placeholder,
    ],
  },
  {
    slug: 'fdFiles',
    dbName: 'fd_files',
    admin: { components: { Label: QUESTION_LABEL } },
    labels: {
      singular: { tr: 'Dosya yükleme', en: 'File upload' },
      plural: { tr: 'Dosya yüklemeleri', en: 'File uploads' },
    },
    fields: [
      ...common(),
      {
        name: 'policyId',
        type: 'select',
        required: true,
        options: Object.keys(UPLOAD_POLICIES),
        label: { tr: 'Yükleme kuralı (dosya türleri ve boyutları)', en: 'Upload policy' },
      },
    ],
  },
  {
    slug: 'fdConsent',
    dbName: 'fd_consent',
    admin: { components: { Label: QUESTION_LABEL } },
    labels: {
      singular: { tr: 'Onay kutusu (KVKK)', en: 'Consent' },
      plural: { tr: 'Onay kutuları', en: 'Consents' },
    },
    fields: [
      ...common(),
      {
        name: 'documentHref',
        type: 'text',
        required: true,
        defaultValue: '/kvkk',
        label: { tr: 'Metin sayfası (ör. /kvkk)', en: 'Document path' },
        validate: (v: unknown) =>
          typeof v === 'string' && v.startsWith('/') ? true : '"/" ile başlamalı (ör. /kvkk)',
      },
    ],
  },
];
