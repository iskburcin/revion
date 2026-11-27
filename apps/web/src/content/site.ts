import type { SiteConfig } from '@revion/schemas';
import { t } from './helpers';

/**
 * Company & contact configuration. Phase 2: "Site Settings" global in the CMS.
 * TODO(client): real phone, address, coordinates and social handles.
 */
export const siteConfig: SiteConfig = {
  name: 'Revion',
  legalName: 'Revion Akustik ve Titreşim Yalıtımı (TODO: ticari ünvan)',
  slogan: t('Binaların Fiziğini Değiştiriyoruz', 'We Change the Physics of Buildings'),
  description: t(
    'Konut, bina mekanik sistemleri, stüdyo ve endüstriyel tesisler için ses, darbe ve titreşim yalıtımı.',
    'Sound, impact and vibration isolation for homes, building services, studios and industrial facilities.',
  ),
  contact: {
    phone: '+90 212 000 00 00',
    whatsapp: '905000000000',
    email: 'info@revion.example',
    address: t('İstanbul, Türkiye', 'Istanbul, Türkiye'),
    workingHours: t('Hafta içi 09:00–18:00', 'Weekdays 09:00–18:00'),
  },
  location: { lat: 41.0082, lng: 28.9784, mapsQuery: 'İstanbul, Türkiye' },
  social: [
    { platform: 'instagram', url: 'https://www.instagram.com/revion', handle: '@revion' },
    { platform: 'linkedin', url: 'https://www.linkedin.com/company/revion', handle: 'Revion' },
    { platform: 'youtube', url: 'https://www.youtube.com/@revion', handle: '@revion' },
    { platform: 'whatsapp', url: 'https://wa.me/905000000000', handle: 'WhatsApp' },
  ],
};
