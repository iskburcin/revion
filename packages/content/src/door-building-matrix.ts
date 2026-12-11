import type { KnownBuildingType, LocalizedString } from '@revion/schemas';
import { t } from './helpers';

/**
 * "Yapı sisteminize göre yalıtım yaklaşımı" (brief §5.3) on the İnşaat door: a summary of
 * brief §6. STUB: the building-types module owns this content in `building-types.ts`.
 * When it lands, build these rows from it and delete this file.
 * Texts are shortened from brief §6 only (no thickness, no dB, no experience claim:
 * client questions S42, S43).
 */
export interface BuildingMatrixRow {
  id: KnownBuildingType;
  /** "Sorun nerede?" */
  problem: LocalizedString;
  /** "Çözüm yönü" */
  direction: LocalizedString;
}

export const buildingMatrix: BuildingMatrixRow[] = [
  {
    id: 'concrete',
    problem: t('Havadan sesi iyi tutar; asıl sorun darbe sesi, yan yollar ve tesisat sesi.', 'Holds airborne sound well; the real issues are impact noise, flanking paths and services noise.'),
    direction: t('Yüzer şap, elastik tavan askısı, kenar bantları, tesisat geçişlerinin yalıtımı.', 'Floating screed, resilient ceiling hangers, edge strips, insulated service penetrations.'),
  },
  {
    id: 'light-steel',
    problem: t('Kütle az: düşük frekanslı sesler ve darbe sesi zor tutulur.', 'Low mass: low-frequency sound and impact noise are hard to hold back.'),
    direction: t('Çok katlı kaplama, ayrıştırılmış profiller, boşlukta mineral yün, hafif yüzer döşeme. Taşıyıcı kontrolü gerekir.', 'Multi-layer boarding, decoupled studs, mineral wool in the cavity, lightweight floating floors. The structure must be checked.'),
  },
  {
    id: 'steel-frame',
    problem: t('Ses ve titreşim çelik elemanlar üzerinden uzağa taşınır.', 'Sound and vibration travel far through the steel members.'),
    direction: t('Elastik mesnet ve takoz, yüzer döşeme, elastik askılı tavan, bağlantılarda ayrıştırma.', 'Resilient bearings and mounts, floating floors, resiliently hung ceilings, decoupled connections.'),
  },
  {
    id: 'timber-clt',
    problem: t('Hafif yapıya benzer: düşük frekanslı darbe sesi kritik.', 'Similar to lightweight construction: low-frequency impact noise is critical.'),
    direction: t('Kütle ve elastik ayrışma birlikte, yüzer döşeme, ayrık tavan.', 'Mass and resilient decoupling together, floating floors, decoupled ceilings.'),
  },
  {
    id: 'masonry-aac',
    problem: t('Sonuç malzemeye ve ek yerlerine bağlı; gazbeton tek başına yüksek yalıtım sağlamaz.', 'Depends on the material and joints; AAC alone does not insulate highly.'),
    direction: t('Ek yerlerinin kapatılması, ek kütle katmanı, ayrık iskeletli kaplama.', 'Sealing joints, an added mass layer, linings on a separate frame.'),
  },
  {
    id: 'prefab-panel',
    problem: t('Panel birleşimleri ve makine titreşimi.', 'Panel joints and machine vibration.'),
    direction: t('Birleşim detayları, makine izolasyonu, ek kütle.', 'Joint details, machine isolation, added mass.'),
  },
];
