import type { CollectionConfig } from 'payload';
import { anyone, isContentEditor } from '../access/roles';

/**
 * Site media (blog covers, door images). Stored in the PUBLIC bucket via the
 * S3 storage plugin; customer files never go here (see lead-files).
 */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: { tr: 'Görsel', en: 'Media' }, plural: { tr: 'Görseller', en: 'Media' } },
  admin: { group: { tr: 'İçerik', en: 'Content' } },
  access: { read: anyone, create: isContentEditor, update: isContentEditor, delete: isContentEditor },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    // Variants for responsive images; sharp strips metadata on resize.
    imageSizes: [
      { name: 'thumb', width: 400, height: 300, position: 'centre' },
      { name: 'card', width: 800 },
      { name: 'hero', width: 1600 },
    ],
    formatOptions: { format: 'webp', options: { quality: 82 } },
    adminThumbnail: 'thumb',
  },
  fields: [
    { name: 'alt', type: 'text', required: true, localized: true, label: { tr: 'Alternatif metin', en: 'Alt text' } },
    { name: 'credit', type: 'text', label: { tr: 'Telif / kaynak', en: 'Credit' } },
  ],
};
