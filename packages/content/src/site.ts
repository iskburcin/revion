import type { SiteConfig } from '@zarf/schemas';
import { generalFaqs } from './faqs';
import { t } from './helpers';

/**
 * Company & contact configuration. Phase 2: "Site Settings" global in the CMS.
 * Identity from the ZARF Akustik brief (2026-12-20, docs/brand/zarf-akustik.md §1).
 * Still open: VKN, exact map pin, domain e-mail (info@zarfakustik.com once the domain is live, Z8).
 */
export const siteConfig: SiteConfig = {
  name: 'ZARF Akustik',
  legalName: 'Doğukan Işık — ZARF Akustik',
  slogan: t(
    'Lüks görünen değil, duyulmayandır.',
    'True luxury is not what you see, but what you don’t hear.',
  ),
  // Brief v3 §4.2 subtitle. The slogan above is shown as the hero's second line (TODO(client S35)).
  heroSubtitle: t(
    'Konut, bina mekaniği, stüdyo ve endüstriyel tesislerde ses, darbe ve titreşim yalıtımı.',
    'Sound, impact and vibration insulation for homes, building services, studios and industrial facilities.',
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
    phone: '+90 542 456 54 82',
    whatsapp: '905424565482',
    // TODO(client): e-mail address not provided yet (the site hides the line until then).
    address: t(
      'Runguçpaşa Mah. Runguçpaşa Cad. No: 29 Kat: 1 Daire: 1, 16700 Karacabey / Bursa',
      'Runguçpaşa Mah. Runguçpaşa Cad. No: 29 Kat: 1 Daire: 1, 16700 Karacabey / Bursa, Türkiye',
    ),
    // TODO(client): confirm working hours.
    workingHours: t('Hafta içi 09:00–18:00', 'Weekdays 09:00–18:00'),
  },
  // No exact pin yet: the map and directions use the address query.
  location: { mapsQuery: 'Runguçpaşa Cad. No:29, Runguçpaşa, 16700 Karacabey/Bursa' },
  faqs: generalFaqs,
  // TODO(abi): pre-rebrand accounts (@revion.*) until ZARF accounts exist; handles are not shown on the site.
  social: [
    {
      platform: 'instagram',
      url: 'https://www.instagram.com/revion.yapiakustigi',
      handle: '@revion.yapiakustigi',
    },
    {
      platform: 'youtube',
      url: 'https://www.youtube.com/@revion.akustik',
      handle: '@revion.akustik',
    },
    { platform: 'whatsapp', url: 'https://wa.me/c/905424565482', handle: '@revion.sesizolasyonu' },
  ],
};
