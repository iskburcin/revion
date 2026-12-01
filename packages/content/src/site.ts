import type { SiteConfig } from '@revion/schemas';
import { generalFaqs } from './faqs';
import { t } from './helpers';

/**
 * Company & contact configuration. Phase 2: "Site Settings" global in the CMS.
 * TODO(client): real phone, address, coordinates and social handles.
 */
export const siteConfig: SiteConfig = {
  name: 'Revion',
  legalName: 'Revion Akustik ve Titreşim Yalıtımı (TODO: ticari ünvan)',
  slogan: t('Lüks görünen değil, duyulmayandır.', 'True luxury is not what you see, but what you don’t hear.'),
  heroSubtitle: t(
    'Asıl konfor ve mahremiyet, göz boyayan yüzeylerde değil; ses ve titreşimi kesen görünmeyen sistemlerde kurulur.',
    'Real comfort and privacy are not built with eye-catching surfaces, but with invisible systems that stop sound and vibration.',
  ),
  disclaimer: t(
    'Saha ve yapı koşullarına göre her ortamda "sıfır ses" taahhüdü verilmez; amaç rahatsız edici gürültü ve titreşimi kontrol altına almaktır.',
    'Depending on site and building conditions, "zero noise" cannot be promised in every setting; the goal is to bring disturbing noise and vibration under control.',
  ),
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
  faqs: generalFaqs,
  social: [
    { platform: 'instagram', url: 'https://www.instagram.com/revion', handle: '@revion' },
    { platform: 'linkedin', url: 'https://www.linkedin.com/company/revion', handle: 'Revion' },
    { platform: 'youtube', url: 'https://www.youtube.com/@revion', handle: '@revion' },
    { platform: 'whatsapp', url: 'https://wa.me/905000000000', handle: 'WhatsApp' },
  ],
};
