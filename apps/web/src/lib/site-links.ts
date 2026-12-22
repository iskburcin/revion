import { knownBuildingType, type BuildingType, type DoorId, type LegalPageSlug, type NoiseType } from '@zarf/schemas';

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
  /** Home section until the "/nasil-calisiyoruz" page exists (Z4). */
  howWeWork: '/#nasil-calisiyoruz',
  /** Home page block (closing CTA; footer link). */
  serviceAreas: '/#hizmet-bolgeleri',
  /** Hakkımızda & Firma Künyesi (Z7). `null` would hide the link. */
  about: '/hakkimizda' as string | null,
} as const;

/** Locale-relative path of a corporate/legal page (Z7, ADR-0024): one URL per slug. */
export function legalPagePath(slug: LegalPageSlug): string {
  return `/${slug}`;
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

/**
 * Door scenarios a noise answer maps to with certainty (brief §5.1 scenario names map
 * one-to-one to a noise type). Anything else is left for the visitor to pick.
 */
const SCENARIOS: Partial<Record<DoorId, Partial<Record<NoiseType, string>>>> = {
  building: { impact: 'footsteps', airborne: 'neighbour-wall' },
};

export function scenarioFor(door: DoorId, noise: NoiseType | null): string | null {
  return (noise && SCENARIOS[door]?.[noise]) ?? null;
}

export interface DoorLinkInput {
  readonly slug: string;
  readonly scenario?: string | null;
  readonly noise?: NoiseType | null;
  readonly building?: BuildingType | null;
}

/**
 * Door page link that carries a visitor's answers to the door page and the form (the old
 * lobby finder is gone since Z3/ADR-0022; kept for door-page deep links, Z4 decides)
 * (`?senaryo=&ses=&yapi=`). "Not sure" / "don't know" are dropped: the form
 * treats them as empty (ADR-0013).
 */
export function doorHref({ slug, scenario, noise, building }: DoorLinkInput): string {
  const params = new URLSearchParams();
  if (scenario) params.set('senaryo', scenario);
  if (noise && noise !== 'unsure') params.set('ses', noise);
  const known = knownBuildingType(building ?? null);
  if (known) params.set('yapi', known);
  const query = params.toString();
  return `/${slug}/${query ? `?${query}` : ''}`;
}

/** "Summary for your building" link on the finder result card. */
export function buildingTypeHref(building: BuildingType | null): string {
  const known = knownBuildingType(building);
  return known ? `${ROUTES.buildingTypes}/#${known}` : `${ROUTES.buildingTypes}/`;
}

/** wa.me click-to-chat link; the number is reduced to digits (it may come from CMS data in phase 2). */
export function whatsappHref(number: string, message: string): string {
  const digits = number.replace(/\D/g, '');
  if (!digits) throw new Error('whatsappHref: empty WhatsApp number');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
