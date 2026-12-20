import type { GlobalConfig } from 'payload';
import { SOCIAL_PLATFORMS } from '@zarf/schemas';
import { anyone, isContentEditor } from '../access/roles';
import { faqArray } from '../fields/common';
import { featuredRefs } from '../fields/featured-refs';

/** Company, contact, map and social settings (mirrors `siteConfigSchema`). */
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
              name: 'slogan',
              type: 'text',
              required: true,
              localized: true,
              label: { tr: 'Ana başlık / motto', en: 'Slogan' },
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
                  tr: 'Boşsa sitede e-posta satırı gösterilmez.',
                  en: 'Hidden on the site when empty.',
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
