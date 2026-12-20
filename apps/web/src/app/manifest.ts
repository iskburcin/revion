import type { MetadataRoute } from 'next';
import { brandColors } from '@zarf/content/brand';
import { asset } from '@/lib/paths';

export const dynamic = 'force-static';

/** Web App Manifest → installable PWA (works offline via public/sw.js). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ZARF Akustik — Ses, Darbe ve Titreşim Yalıtımı',
    short_name: 'ZARF Akustik',
    description: 'Konut, bina mekanik, stüdyo ve endüstriyel ses/titreşim yalıtımı.',
    start_url: asset('/tr/'),
    scope: asset('/'),
    display: 'standalone',
    background_color: brandColors.paper,
    theme_color: brandColors.anthracite,
    lang: 'tr',
    icons: [
      { src: asset('/icon.svg'), sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      { src: asset('/icon-maskable.svg'), sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
    ],
  };
}
