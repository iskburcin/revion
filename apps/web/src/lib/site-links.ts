import type { LegalPageSlug } from '@zarf/schemas';

/**
 * Every internal route the site shell and the home page link to, in one place, so the
 * modules that own those pages (building types, knowledge centre, trust pages) can
 * be wired in by changing a constant here (brief v3 §4.1, ADR-0016).
 */
export const ROUTES = {
  preAnalysis: '/on-analiz',
  buildingTypes: '/yapi-tipleri',
  knowledge: '/bilgi-merkezi',
  contact: '/iletisim',
  blog: '/blog',
  privacy: '/kvkk',
  /** The 7-step process and the measurement approach (ADR-0025). */
  howWeWork: '/nasil-calisiyoruz',
  /** Technical section drawings (ADR-0025). */
  systems: '/teknik-sistemler',
  /** Home page block (closing CTA; footer link). */
  serviceAreas: '/#hizmet-bolgeleri',
  /** Hakkımızda & Firma Künyesi (Z7). `null` would hide the link. */
  about: '/hakkimizda' as string | null,
} as const;

/** Locale-relative path of a corporate/legal page (Z7, ADR-0024): one URL per slug. */
export function legalPagePath(slug: LegalPageSlug): string {
  return `/${slug}`;
}

/** Anchor of one technical system on `/teknik-sistemler`. */
export function systemHref(slug: string): string {
  return `${ROUTES.systems}/#${slug}`;
}

/**
 * Knowledge-centre anchors (brief §7.1: `/bilgi-merkezi/#<slug>`). Shared with the
 * knowledge-centre module; change a slug here and there together.
 */
export const KNOWLEDGE_SLUGS = {
  massSpringMass: 'kutle-yay-kutle',
  floatingFloor: 'yuzer-doseme-nedir',
  airborneVsImpact: 'havadan-ses-darbe-sesi-farki',
  lightSteel: 'hafif-celik-ses-yalitimi',
  decibel: 'desibel-nedir',
  whatToSend: 'hangi-bilgileri-gondermeliyim',
} as const;
export type KnowledgeKey = keyof typeof KNOWLEDGE_SLUGS;

export function knowledgeHref(key: KnowledgeKey): string {
  return `${ROUTES.knowledge}/#${KNOWLEDGE_SLUGS[key]}`;
}

/** wa.me click-to-chat link; the number is reduced to digits (it may come from CMS data in phase 2). */
export function whatsappHref(number: string, message: string): string {
  const digits = number.replace(/\D/g, '');
  if (!digits) throw new Error('whatsappHref: empty WhatsApp number');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
