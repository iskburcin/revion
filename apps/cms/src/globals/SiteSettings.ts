import type { GlobalConfig } from 'payload';
import { SLOGAN_PLACEMENTS, SOCIAL_PLATFORMS } from '@zarf/schemas';
import { anyone, isContentEditor } from '../access/roles';
import { contentFlagFields, validateDomain, validateTaxNumber } from '../fields/site-identity';
import { faqArray } from '../fields/common';
import { featuredRefs } from '../fields/featured-refs';

/**
 * Company, contact, map, social settings and content flags (mirrors `siteConfigSchema`
 * and `contentFlagsSchema`, ADR-0021).
 */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: { tr: 'Site ayarları', en: 'Site settings' },
  admin: { group: { tr: 'Yönetim', en: 'Admin' } },
  access: { read: anyone, update: isContentEditor },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: { tr: 'Marka', en: 'Brand' },
          fields: [
            { name: 'name', type: 'text', required: true, defaultValue: 'ZARF Akustik' },
            {
              name: 'legalName',
              type: 'text',
              required: true,
              label: { tr: 'Ticari ünvan', en: 'Legal name' },
            },
            {
              name: 'activity',
              type: 'textarea',
              required: true,
              localized: true,
              label: { tr: 'Faaliyet tanımı', en: 'Activity line' },
              admin: {
                description: {
                  tr: 'ör. "Mekanik ve Yapı Akustiği | Ses ve Titreşim İzolasyonu Projelendirme ve Uygulama"',
                  en: 'Full activity line shown on the corporate page and in the footer.',
                },
              },
            },
            {
              name: 'activityShort',
              type: 'text',
              required: true,
              localized: true,
              label: { tr: 'Kısa faaliyet tanımı', en: 'Short activity line' },
            },
            {
              name: 'slogan',
              type: 'text',
              required: true,
              localized: true,
              label: { tr: 'Ana başlık / motto', en: 'Slogan' },
            },
            {
              name: 'sloganPlacements',
              type: 'select',
              hasMany: true,
              options: SLOGAN_PLACEMENTS.map((value) => ({
                value,
                label: {
                  hero: { tr: 'Ana sayfa üst bölüm', en: 'Home hero' },
                  footer: { tr: 'Alt bilgi (footer)', en: 'Footer' },
                  social: { tr: 'Sosyal medya', en: 'Social media' },
                  about: { tr: 'Hakkımızda', en: 'About page' },
                }[value],
              })),
              defaultValue: ['hero', 'footer'],
              label: { tr: 'Motto nerede görünsün?', en: 'Where may the slogan appear?' },
              admin: {
                description: {
                  tr: 'Motto yalnızca marka iletişiminde kullanılır; teknik içerikte performans vaadi olarak kullanılmaz.',
                  en: 'Brand communication only; never used as a performance claim in technical content.',
                },
              },
            },
            {
              name: 'heroSubtitle',
              type: 'textarea',
              required: true,
              localized: true,
              label: { tr: 'Motto altı metin', en: 'Subtitle' },
            },
            {
              name: 'disclaimer',
              type: 'textarea',
              required: true,
              localized: true,
              label: { tr: 'Alt bilgi notu', en: 'Disclaimer' },
              admin: {
                description: {
                  tr: 'Lobinin en altında küçük punto ile gösterilir.',
                  en: 'Shown in small print at the bottom of the lobby.',
                },
              },
            },
            { name: 'description', type: 'textarea', required: true, localized: true },
            { name: 'logo', type: 'upload', relationTo: 'media' },
          ],
        },
        {
          label: { tr: 'Firma künyesi', en: 'Company details' },
          fields: [
            {
              name: 'taxOffice',
              type: 'text',
              required: true,
              label: { tr: 'Vergi dairesi', en: 'Tax office' },
            },
            {
              name: 'taxNumber',
              type: 'text',
              label: { tr: 'Vergi kimlik no (VKN)', en: 'Tax number (VKN)' },
              validate: validateTaxNumber,
              admin: {
                description: {
                  tr: '10 haneli VKN. TC kimlik no (11 hane) KVKK gereği kabul edilmez; şahıs firmasında vergi dairesi + MERSIS yeterli. Boşsa yasal sayfalarda eksik olarak işaretlenir.',
                  en: '10-digit VKN only. An 11-digit TCKN is rejected (KVKK, public settings).',
                },
              },
            },
            {
              name: 'domain',
              type: 'text',
              label: { tr: 'Alan adı', en: 'Domain' },
              validate: validateDomain,
              admin: {
                description: {
                  tr: 'ör. www.zarfakustik.com (alan adı yayına alınınca, Z8).',
                  en: 'e.g. www.example.com, once the domain is live.',
                },
              },
            },
          ],
        },
        {
          label: { tr: 'İletişim', en: 'Contact' },
          fields: [
            { name: 'phone', type: 'text', required: true },
            {
              name: 'whatsapp',
              type: 'text',
              required: true,
              admin: { description: 'Ülke koduyla, sadece rakam: 905xxxxxxxxx' },
            },
            {
              name: 'email',
              type: 'email',
              admin: {
                description: {
                  tr: 'Alan adlı e-posta (ör. info@…). Boşsa sitede e-posta satırı gösterilmez.',
                  en: 'Domain e-mail. Hidden on the site when empty.',
                },
              },
            },
            { name: 'address', type: 'textarea', required: true, localized: true },
            { name: 'workingHours', type: 'text', required: true, localized: true },
          ],
        },
        {
          label: { tr: 'Harita', en: 'Map' },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'lat',
                  type: 'number',
                  min: -90,
                  max: 90,
                  admin: {
                    description: {
                      tr: 'Boşsa yol tarifi adres metniyle yapılır.',
                      en: 'Empty: directions use the query.',
                    },
                  },
                },
                { name: 'lng', type: 'number', min: -180, max: 180 },
              ],
            },
            {
              name: 'mapsQuery',
              type: 'text',
              required: true,
              label: { tr: 'Google Haritalar arama metni', en: 'Google Maps query' },
            },
          ],
        },
        {
          label: { tr: 'Bayraklar', en: 'Flags' },
          fields: contentFlagFields,
        },
        {
          label: { tr: 'SSS', en: 'FAQ' },
          fields: [faqArray()],
        },
        {
          label: { tr: 'Öne çıkanlar', en: 'Featured' },
          fields: [
            featuredRefs('lobbyFeatured', {
              label: { tr: 'Ana sayfada öne çıkanlar', en: 'Featured on the home page' },
              maxRows: 8,
              description: {
                tr: 'Ana sayfada (lobi) gösterilecek projeler ve yazılar. Bir içerik seçilen dilde yayında değilse o dilde gizlenir.',
                en: 'Projects and posts on the home page. Hidden in a language where they are not published.',
              },
            }),
          ],
        },
        {
          label: { tr: 'Sosyal medya', en: 'Social' },
          fields: [
            {
              name: 'social',
              type: 'array',
              fields: [
                {
                  name: 'platform',
                  type: 'select',
                  required: true,
                  options: [...SOCIAL_PLATFORMS],
                },
                {
                  name: 'url',
                  type: 'text',
                  required: true,
                  validate: (v: unknown) =>
                    typeof v === 'string' && v.startsWith('https://')
                      ? true
                      : 'https:// ile başlamalı',
                },
                { name: 'handle', type: 'text', required: true },
              ],
            },
          ],
        },
      ],
    },
  ],
};
