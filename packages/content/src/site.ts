import type { SiteConfig } from '@zarf/schemas';
import { generalFaqs } from './faqs';
import { t } from './helpers';

/**
 * Company & contact configuration. Phase 2: "Site Settings" global in the CMS.
 * Identity from the ZARF Akustik brief (2026-12-20, docs/brand/zarf-akustik.md §1).
 * Still open: VKN (Z-S1), exact map pin, domain + e-mail (info@zarfakustik.com once the
 * domain is live, Z8; Z-S3), slogan surfaces (Z-S10).
 */
export const siteConfig: SiteConfig = {
  name: 'ZARF Akustik',
  legalName: 'Doğukan Işık — ZARF Akustik',
  activity: t(
    'Mekanik ve Yapı Akustiği | Ses ve Titreşim İzolasyonu Projelendirme ve Uygulama',
    'Mechanical and Building Acoustics | Sound and Vibration Isolation Design and Installation',
  ),
  activityShort: t('Mekanik ve Yapı Akustiği Sistemleri', 'Mechanical and Building Acoustics Systems'),
  company: {
    taxOffice: 'Karacabey',
    // TODO(abi Z-S1): VKN not provided yet; legal pages show a placeholder until then.
    // TODO(Z8): domain: 'www.zarfakustik.com' once DNS + HTTPS are live (docs/devops/yayin-rehberi.md).
  },
  slogan: t(
    'Lüks görünen değil, duyulmayandır.',
    'True luxury is not what you see, but what you don’t hear.',
  ),
  // Brand communication only (brand doc §1). TODO(abi Z-S10): confirm the surfaces.
  sloganPlacements: ['hero', 'footer'],
  // ZARF brief §6.1 hero sub-copy (home page, Z3 / ADR-0022).
  heroSubtitle: t(
    'Makine ve tesisat kaynaklı titreşimlerden yapı içindeki hava doğuşlu ses ve darbe sesi problemlerine kadar; ölçüm, teknik değerlendirme, projelendirme ve uygulama süreçlerini bir bütün olarak ele alıyoruz.',
    'From vibration caused by machines and building services to airborne and impact sound inside buildings, we handle measurement, technical assessment, design and installation as one whole.',
  ),
  disclaimer: t(
    'Saha ve yapı koşullarına göre her ortamda "sıfır ses" taahhüdü verilmez; amaç rahatsız edici gürültü ve titreşimi kontrol altına almaktır.',
    'Depending on site and building conditions, "zero noise" cannot be promised in every setting; the goal is to bring disturbing noise and vibration under control.',
  ),
  description: t(
    'Mekanik ve endüstriyel tesisler, konutlar ve ticari mekânlar için ses ve titreşim izolasyonu projelendirme ve uygulama.',
    'Sound and vibration isolation design and installation for mechanical and industrial facilities, homes and commercial spaces.',
  ),
  contact: {
    phone: '+90 542 456 54 82',
    whatsapp: '905424565482',
    // TODO(client): e-mail address not provided yet (the site hides the line until then).
    address: t(
      'Runguçpaşa Mah. Runguçpaşa Cad. No: 29 Kat: 1 Daire: 1, 16700 Karacabey / Bursa',
      'Runguçpaşa Mah. Runguçpaşa Cad. No: 29 Kat: 1 Daire: 1, 16700 Karacabey / Bursa, Türkiye',
    ),
    // TODO(abi): working hours; a neutral line until confirmed.
    workingHours: t('Görüşme ve keşif randevuyla planlanır.', 'Calls and surveys are arranged by appointment.'),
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
    { platform: 'whatsapp', url: 'https://wa.me/c/905424565482', handle: 'ZARF Akustik' },
  ],
};
