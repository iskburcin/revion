import type { GlobalConfig } from 'payload';
import { SOCIAL_PLATFORMS } from '@revion/schemas';
import { anyone, isContentEditor } from '../access/roles';
import { faqArray } from '../fields/common';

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
            { name: 'name', type: 'text', required: true, defaultValue: 'Revion' },
            { name: 'legalName', type: 'text', required: true, label: { tr: 'Ticari ünvan', en: 'Legal name' } },
            { name: 'slogan', type: 'text', required: true, localized: true, label: { tr: 'Ana başlık / motto', en: 'Slogan' } },
            { name: 'heroSubtitle', type: 'textarea', required: true, localized: true, label: { tr: 'Motto altı metin', en: 'Subtitle' } },
            {
              name: 'disclaimer',
              type: 'textarea',
              required: true,
              localized: true,
              label: { tr: 'Alt bilgi notu', en: 'Disclaimer' },
              admin: { description: { tr: 'Lobinin en altında küçük punto ile gösterilir.', en: 'Shown in small print at the bottom of the lobby.' } },
            },
            { name: 'description', type: 'textarea', required: true, localized: true },
            { name: 'logo', type: 'upload', relationTo: 'media' },
          ],
        },
        {
          label: { tr: 'İletişim', en: 'Contact' },
          fields: [
            { name: 'phone', type: 'text', required: true },
            { name: 'whatsapp', type: 'text', required: true, admin: { description: 'Ülke koduyla, sadece rakam: 905xxxxxxxxx' } },
            { name: 'email', type: 'email', required: true },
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
                { name: 'lat', type: 'number', required: true, min: -90, max: 90 },
                { name: 'lng', type: 'number', required: true, min: -180, max: 180 },
              ],
            },
            { name: 'mapsQuery', type: 'text', required: true, label: { tr: 'Google Haritalar arama metni', en: 'Google Maps query' } },
          ],
        },
        {
          label: { tr: 'SSS', en: 'FAQ' },
          fields: [faqArray()],
        },
        {
          label: { tr: 'Sosyal medya', en: 'Social' },
          fields: [
            {
              name: 'social',
              type: 'array',
              fields: [
                { name: 'platform', type: 'select', required: true, options: [...SOCIAL_PLATFORMS] },
                {
                  name: 'url',
                  type: 'text',
                  required: true,
                  validate: (v: unknown) => (typeof v === 'string' && v.startsWith('https://') ? true : 'https:// ile başlamalı'),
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
