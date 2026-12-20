import type { BuildingTypePageInput, KnownBuildingType } from '@zarf/schemas';
import { t } from './helpers';

/**
 * Building-type pages (brief v3 §6, ADR-0014). Text is copied from brief §6; where §6
 * has nothing, the wording comes from brief §7.3 or the field stays empty with a
 * TODO(client). Never add thicknesses, dB values, standards or experience claims here
 * (brief §1, §12, client question S43).
 */

/** URL slugs under /yapi-tipleri/ (ADR-0014). The menu and door pages link to these. */
export const buildingTypeSlugs: Record<KnownBuildingType, string> = {
  concrete: 'betonarme',
  'light-steel': 'hafif-celik',
  'steel-frame': 'celik-karkas',
  'timber-clt': 'ahsap-clt',
  'masonry-aac': 'yigma-gazbeton',
  'prefab-panel': 'prefabrik-panel',
};

// relatedDoors are a navigation default (brief §5.3 scenarios and the §6 headings,
// e.g. "otel, ofis, sanayi", "depo, fabrika"), not a claim. TODO(client S42): review.
export const buildingTypePages: BuildingTypePageInput[] = [
  {
    id: 'concrete',
    slug: buildingTypeSlugs.concrete,
    order: 0,
    icon: 'building',
    title: t('Betonarmede darbe sesi ve ses yalıtımı', 'Impact noise and sound insulation in reinforced concrete'),
    examples: t('Kolon-kiriş, tünel kalıp', 'Column-beam frame, tunnel formwork'),
    problem: t(
      'Kütle fazla olduğu için havadan gelen sesi iyi tutar. Ana sorunlar darbe sesi, yapı üzerinden yayılan ses (yan yollar) ve tesisat sesi.',
      'Its high mass holds airborne sound well. The main problems are impact noise, sound travelling through the structure (flanking paths) and plumbing noise.',
    ),
    solutionDirection: [
      t('Yüzer şap', 'Floating screed'),
      t('Darbe yalıtım katmanı', 'Impact insulation layer'),
      t('Elastik tavan askısı', 'Resilient ceiling hangers'),
      t('Ses köprülerinin kesilmesi', 'Cutting sound bridges'),
      t('Kenar bantları', 'Edge strips'),
      t('Tesisat geçişlerinin yalıtımı', 'Insulating service penetrations'),
    ],
    watchOuts: [
      t(
        'Şap duvara temas ederse yüzer sistemin faydası azalır.',
        'If the screed touches the wall, the floating system loses much of its benefit.',
      ),
    ],
    summary: {
      problem: t('Darbe sesi, yan yollar, tesisat sesi', 'Impact noise, flanking paths, plumbing noise'),
      approach: t(
        'Yüzer şap, elastik tavan askısı, ses köprülerinin kesilmesi',
        'Floating screed, resilient ceiling hangers, cutting sound bridges',
      ),
    },
    relatedDoors: ['homeowners', 'projects', 'mechanical'],
    seo: {
      title: t('Betonarmede darbe sesi ve ses yalıtımı', 'Impact noise in reinforced concrete buildings'),
      description: t(
        'Betonarme yapılarda darbe sesi, yan yollar ve tesisat sesi neden duyulur? Sorunun nerede çıktığı, çözüm yönü ve ses izolasyonunda dikkat edilecekler.',
        'Why impact noise, flanking paths and plumbing noise are heard in reinforced concrete buildings: where the problem appears, the solution direction and what to watch out for.',
      ),
    },
  },
  {
    id: 'light-steel',
    slug: buildingTypeSlugs['light-steel'],
    order: 1,
    icon: 'layers',
    title: t('Hafif çelik yapılarda ses yalıtımı', 'Sound insulation in light steel buildings'),
    examples: t('LGSF', 'LGSF'),
    problem: t(
      'Kütle az olduğu için özellikle düşük frekanslı sesler ve darbe sesi zor tutulur.',
      'With little mass, low-frequency sound and impact noise in particular are hard to hold back.',
    ),
    solutionDirection: [
      t('Çok katlı kaplama ile kütle artırma', 'Adding mass with multi-layer boarding'),
      t('Profillerin ayrıştırılması', 'Decoupling the studs and profiles'),
      t('Boşlukta mineral yün', 'Mineral wool in the cavity'),
      t('Elastik bağlantılar', 'Resilient connections'),
      t('Hafif yüzer döşeme sistemleri', 'Lightweight floating floor systems'),
    ],
    watchOuts: [
      t(
        'Katman sayısı arttıkça ağırlık taşıyıcıya yük bindirir. Bu nedenle hesap ve taşıyıcı sistem kontrolü gerekir. Bu kontrol gerektiğinde statik hesap yetkinliği olan bir uzmanla birlikte yürütülür.',
        'Every extra layer adds weight to the structure. That is why a calculation and a check of the load-bearing system are needed. When required, this check is carried out together with a structural engineer.',
      ),
    ],
    summary: {
      problem: t('Az kütle: düşük frekanslı ses ve darbe sesi', 'Low mass: low-frequency sound and impact noise'),
      approach: t(
        'Çok katlı kaplama, profillerin ayrıştırılması, boşlukta mineral yün',
        'Multi-layer boarding, decoupled profiles, mineral wool in the cavity',
      ),
    },
    relatedDoors: ['homeowners', 'projects'],
    seo: {
      title: t('Hafif çelik (LGSF) yapılarda ses yalıtımı', 'Sound insulation in light steel (LGSF) buildings'),
      description: t(
        'Hafif çelik (LGSF) yapılarda düşük frekanslı ses ve darbe sesi neden zor tutulur? Çözüm yönü, ses izolasyonunda dikkat edilecekler ve ne zaman ölçüm gerekir.',
        'Why low-frequency sound and impact noise are hard to hold back in light steel (LGSF) buildings: the solution direction, what to watch out for and when to measure.',
      ),
    },
  },
  {
    id: 'steel-frame',
    slug: buildingTypeSlugs['steel-frame'],
    order: 2,
    icon: 'building-2',
    title: t('Çelik karkas yapılarda ses ve titreşim yalıtımı', 'Sound and vibration insulation in steel frame buildings'),
    examples: t('Ağır çelik: otel, ofis, sanayi', 'Heavy steel: hotels, offices, industry'),
    problem: t(
      'Ses ve titreşim çelik elemanlar üzerinden uzağa taşınır.',
      'Sound and vibration travel far through the steel members.',
    ),
    solutionDirection: [
      t('Elastik mesnet ve takoz', 'Resilient bearings and isolation mounts'),
      t('Yüzer döşeme', 'Floating floor'),
      t('Elastik askılı tavan', 'Ceiling on resilient hangers'),
      t('Bağlantı noktalarında ayrıştırma', 'Decoupling at the connection points'),
    ],
    watchOuts: [
      t(
        'Makine ve ekipman titreşimi için doğal frekans hesabı gerekir.',
        'Machine and equipment vibration needs a natural frequency calculation.',
      ),
    ],
    summary: {
      problem: t(
        'Ses ve titreşim çelik elemanlarla uzağa taşınır',
        'Sound and vibration travel far through the steel',
      ),
      approach: t(
        'Elastik mesnet ve takoz, yüzer döşeme, bağlantı noktalarında ayrıştırma',
        'Resilient bearings and mounts, floating floor, decoupled connections',
      ),
    },
    relatedDoors: ['commercial', 'mechanical', 'projects'],
    seo: {
      title: t('Çelik karkas yapılarda ses ve titreşim yalıtımı', 'Sound and vibration insulation in steel frame buildings'),
      description: t(
        'Otel, ofis ve sanayi gibi ağır çelik karkas yapılarda ses ve titreşim neden uzağa taşınır? Çözüm yönü ve ses izolasyonunda dikkat edilecekler.',
        'Why sound and vibration travel far in heavy steel frame buildings such as hotels, offices and industrial sites: the solution direction and what to watch out for.',
      ),
    },
  },
  {
    id: 'timber-clt',
    slug: buildingTypeSlugs['timber-clt'],
    order: 3,
    icon: 'tree-pine',
    title: t('Ahşap ve CLT yapılarda ses yalıtımı', 'Sound insulation in timber and CLT buildings'),
    problem: t(
      'Hafif yapıya benzer: düşük frekanslı darbe sesi kritik.',
      'Similar to lightweight construction: low-frequency impact noise is critical.',
    ),
    solutionDirection: [
      t('Kütle ve elastik ayrışmanın birlikte kullanılması', 'Using mass and resilient decoupling together'),
      t('Yüzer döşeme', 'Floating floor'),
      t('Ayrık tavan', 'Independent ceiling'),
    ],
    watchOuts: [
      t(
        'Nem ve hareket payı gibi ahşaba özgü konular detaylarda göz önünde bulundurulur.',
        'Timber-specific issues such as moisture and allowance for movement are taken into account in the details.',
      ),
    ],
    summary: {
      problem: t('Düşük frekanslı darbe sesi', 'Low-frequency impact noise'),
      approach: t(
        'Kütle ve elastik ayrışma birlikte, yüzer döşeme, ayrık tavan',
        'Mass and resilient decoupling together, floating floor, independent ceiling',
      ),
    },
    relatedDoors: ['homeowners', 'projects'],
    seo: {
      title: t('Ahşap ve CLT yapılarda ses yalıtımı', 'Sound insulation in timber and CLT buildings'),
      description: t(
        'Ahşap ve CLT yapılarda düşük frekanslı darbe sesi neden kritiktir? Çözüm yönü ve ahşaba özgü dikkat edilecekler.',
        'Why low-frequency impact noise is critical in timber and CLT buildings: the solution direction and timber-specific points to watch.',
      ),
    },
  },
  {
    id: 'masonry-aac',
    slug: buildingTypeSlugs['masonry-aac'],
    order: 4,
    icon: 'brick-wall',
    title: t('Yığma ve gazbeton yapılarda ses yalıtımı', 'Sound insulation in masonry and AAC buildings'),
    problem: t(
      'Ses geçirgenliği malzemeye ve derz/ek yerlerine bağlıdır. Gazbeton hafif olduğu için tek başına yüksek yalıtım sağlamaz.',
      'How much sound passes through depends on the material and on the joints. AAC is light, so on its own it does not provide high insulation.',
    ),
    solutionDirection: [
      t('Ek yerlerinin kapatılması', 'Sealing the joints'),
      t('Ek kütle katmanı', 'An additional mass layer'),
      t('Ayrık iskeletli kaplama', 'Lining on an independent frame'),
    ],
    // §6.5 has no "Dikkat" line; this sentence is from brief §7.3 ("Gazbeton ve tuğla…").
    watchOuts: [
      t(
        'Derz ve ek yerlerinin iyi kapatılması çok önemlidir.',
        'Sealing the mortar joints and junctions well is very important.',
      ),
    ],
    summary: {
      problem: t('Derz ve ek yerleri, hafif gazbeton', 'Joints and junctions, lightweight AAC'),
      approach: t(
        'Ek yerlerinin kapatılması, ek kütle, ayrık iskeletli kaplama',
        'Sealed joints, added mass, lining on an independent frame',
      ),
    },
    relatedDoors: ['homeowners', 'projects'],
    seo: {
      title: t('Yığma ve gazbeton yapılarda ses yalıtımı', 'Sound insulation in masonry and AAC buildings'),
      description: t(
        'Yığma ve gazbeton duvarlarda ses neden geçer? Derz ve ek yerlerinin etkisi, çözüm yönü ve ses izolasyonunda dikkat edilecekler.',
        'Why sound passes through masonry and AAC walls: the effect of joints, the solution direction and what to watch out for.',
      ),
    },
  },
  {
    id: 'prefab-panel',
    slug: buildingTypeSlugs['prefab-panel'],
    order: 5,
    icon: 'warehouse',
    title: t(
      'Prefabrik ve sandviç panel yapılarda ses ve titreşim yalıtımı',
      'Sound and vibration insulation in prefab and sandwich panel buildings',
    ),
    examples: t('Depo, fabrika', 'Warehouses, factories'),
    problem: t('Panel birleşimleri ve makine titreşimi.', 'Panel joints and machine vibration.'),
    solutionDirection: [
      t('Birleşim detayları', 'Joint details'),
      t('Makine izolasyonu', 'Machine isolation'),
      t('Ek kütle', 'Added mass'),
    ],
    // TODO(client): brief §6.6 has no "Dikkat" text; the block stays hidden until it is written.
    watchOuts: [],
    summary: {
      problem: t('Panel birleşimleri ve makine titreşimi', 'Panel joints and machine vibration'),
      approach: t('Birleşim detayları, makine izolasyonu, ek kütle', 'Joint details, machine isolation, added mass'),
    },
    relatedDoors: ['mechanical', 'commercial'],
    seo: {
      title: t(
        'Prefabrik ve sandviç panel yapılarda ses ve titreşim yalıtımı',
        'Sound and vibration insulation in prefab and sandwich panel buildings',
      ),
      description: t(
        'Depo ve fabrika gibi prefabrik ve sandviç panel yapılarda panel birleşimleri ve makine titreşimi: sorunun nerede çıktığı ve çözüm yönü.',
        'Panel joints and machine vibration in prefab and sandwich panel buildings such as warehouses and factories: where the problem appears and the solution direction.',
      ),
    },
  },
];
