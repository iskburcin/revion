import type { TechnicalSystemInput } from '@zarf/schemas';
import { doorTerms as term } from './door-terms';
import { t } from './helpers';

/**
 * The eight technical systems of `/teknik-sistemler` (brief §6.4, brand doc §5.4; ADR-0025).
 * Principles only: no thickness, dB or frequency figures, because those are set per project.
 * `parts` is the numbered legend of the drawing in
 * `apps/web/src/components/systems/drawings.tsx`; keep the order in step with its callouts.
 * TODO(abi): drawings and texts wait for the owner's technical approval.
 */
export const technicalSystems: TechnicalSystemInput[] = [
  {
    id: 'mass-spring-mass',
    slug: 'kutle-yay-kutle',
    title: t('Kütle-yay-kütle duvar', 'Mass-spring-mass wall'),
    purpose: t(
      'Konuşma, televizyon ve müzik gibi hava doğuşlu sesin bir mahalden diğerine geçişini azaltmak için.',
      'To reduce airborne sound such as speech, television and music passing from one room to the next.',
    ),
    principle: t(
      'İki kütle katmanı arasındaki hava boşluğu yay gibi davranır. Katmanlar birbirine rijit bağlanmadığında, sistemin rezonans frekansının üzerinde aynı ağırlıktaki tek katmandan daha yüksek yalıtım elde edilebilir. Boşluktaki mineral yün, boşluk içindeki yankıyı ve rezonansı sönümler.',
      'The air gap between two layers of mass acts like a spring. When the layers are not rigidly connected, the system can insulate better than a single layer of the same weight above its resonance frequency. Mineral wool in the cavity damps the reverberation and resonance inside it.',
    ),
    watchOuts: [
      t('İki katmanı birleştiren ortak dikme, vida ya da harç artığı yayı kısa devre yapar.', 'A shared stud, a screw or mortar joining the two layers short-circuits the spring.'),
      t('Dar boşluk ve hafif katman, rezonansı duyulan bas bölgesine taşıyabilir.', 'A narrow cavity and light layers can move the resonance into the audible bass range.'),
      t('Çevre derzleri elastik mastikle kapatılmazsa ses aralıktan geçer.', 'If the perimeter joints are not closed with elastic sealant, sound passes through the gaps.'),
    ],
    limit: t(
      'Rezonans frekansı ve altında üstünlüğünü kaybeder. Bas ağırlıklı kaynakta kütle ve boşluk derinliği buna göre artırılır; yan yollar ayrıca ele alınır.',
      'It loses its advantage at and below the resonance frequency. For bass-heavy sources, mass and cavity depth are increased accordingly, and flanking paths are treated separately.',
    ),
    drawing: {
      id: 'mass-spring-mass',
      alt: t(
        'Döşeme ile tavan arasındaki çift kabuklu duvarın düşey kesiti ve yanında yay modeli: iki ayrı kütle katmanı, arada mineral yün dolgulu boşluk.',
        'Vertical section of a double-leaf wall between floor and ceiling with its spring model: two separate layers of mass and a cavity filled with mineral wool.',
      ),
      parts: [
        t('Birinci kütle: çift kat levha', 'First mass: double boarding'),
        t('Yay: levhalar arasındaki hava boşluğu', 'Spring: the air cavity between the leaves'),
        t('Boşlukta mineral yün', 'Mineral wool in the cavity'),
        t('İkinci kütle: çift kat levha', 'Second mass: double boarding'),
        t('Çevrede elastik bant ve mastik', 'Resilient strip and sealant around the perimeter'),
      ],
    },
    doors: ['building', 'commercial'],
    terms: [term.massSpringMass],
  },
  {
    id: 'decoupled-frame',
    slug: 'bagimsiz-karkas',
    title: t('Bağımsız karkas ve elastomerik bağlantı', 'Independent frame and elastomeric fixings'),
    purpose: t(
      'Mevcut bir duvarın önüne, o duvara titreşim aktarmayan yeni bir kütle katmanı kurmak için.',
      'To build a new layer of mass in front of an existing wall without passing vibration between them.',
    ),
    principle: t(
      'Karkas mevcut duvara değmeden döşeme ile tavan arasında durur. Profillerin yapıya bastığı yerlere elastomerik bant konur. Yükseklik nedeniyle duvara tutturmak gerekiyorsa bağlantı, içinde elastomer eleman bulunan bir askıyla yapılır.',
      'The frame stands between floor and ceiling without touching the existing wall. Elastomeric strips go wherever the profiles bear on the structure. If the height calls for a fixing to the wall, it is made with a bracket that contains an elastomer element.',
    ),
    watchOuts: [
      t('Elastik askının içinden geçip duvara ulaşan uzun bir vida, askıyı etkisiz bırakır.', 'A long screw that passes through the resilient bracket into the wall makes the bracket useless.'),
      t('Levhalar döşemeye ve yan duvarlara dayanmaz; aralık elastik mastikle doldurulur.', 'The boards do not rest on the floor or side walls; the gap is filled with elastic sealant.'),
      t('Karşılıklı priz kutuları ve ağır dolap askıları baştan planlanır.', 'Back-to-back sockets and fixings for heavy cabinets are planned from the start.'),
    ],
    limit: t(
      'Ses asıl olarak döşeme ya da tavandan dolaşıyorsa tek duvara yapılan kaplamanın etkisi sınırlı kalır.',
      'If the sound mainly travels around through the floor or ceiling, lining a single wall has a limited effect.',
    ),
    drawing: {
      id: 'decoupled-frame',
      alt: t(
        'Mevcut duvarın önünde, duvara değmeyen karkasın düşey kesiti: altta ve üstte elastomerik bant, ortada elastik duvar bağlantısı, önde çift kat levha.',
        'Vertical section of a frame standing clear of the existing wall: elastomeric strips at top and bottom, a resilient wall bracket at mid-height and double boarding in front.',
      ),
      parts: [
        t('Mevcut duvar', 'Existing wall'),
        t('Duvara değmeyen bağımsız karkas ve mineral yün', 'Independent frame clear of the wall, with mineral wool'),
        t('Profil altında ve üstünde elastomerik bant', 'Elastomeric strip under and above the profiles'),
        t('Gerektiğinde elastik duvar bağlantısı', 'Resilient wall bracket where needed'),
        t('Çift kat levha, kenarda elastik mastik', 'Double boarding with elastic sealant at the edges'),
      ],
    },
    doors: ['building', 'commercial'],
    terms: [term.soundBridge],
  },
  {
    id: 'wool-barrier',
    slug: 'mineral-yun-ve-bariyer',
    title: t('Mineral yün ve ses bariyeri katmanları', 'Mineral wool and sound barrier layers'),
    purpose: t(
      'Kaplama kalınlığının sınırlı olduğu yerde kütle ve yutuculuğu doğru sırayla bir araya getirmek için.',
      'To combine mass and absorption in the right order where the lining has to stay thin.',
    ),
    principle: t(
      'İki malzeme farklı iş yapar. Mineral yün gözeneklidir: boşluktaki sesi yutar, tek başına ses geçişini durduracak kütlesi yoktur. Bariyer ağır ve esnektir: iki levha arasına girdiğinde fazla kalınlık eklemeden kütle ve sönüm katar.',
      'The two materials do different jobs. Mineral wool is porous: it absorbs sound in the cavity but on its own has no mass to stop sound passing through. The barrier is heavy and limp: placed between two boards, it adds mass and damping without much thickness.',
    ),
    watchOuts: [
      t('Bariyer ekleri bindirmeli yapılır ve bantlanır; açık ek yeri zayıf noktadır.', 'Barrier joints overlap and are taped; an open joint is a weak point.'),
      t('Mineral yün boşluğa sıkıştırılmadan yerleştirilir.', 'Mineral wool is placed in the cavity without compressing it.'),
      t('Eklenen ağırlık karkas ve bağlantı seçimine dahil edilir.', 'The added weight is included when the frame and fixings are chosen.'),
    ],
    limit: t(
      'Mevcut duvara doğrudan yapıştırılan bariyer ya da tek başına kullanılan yün, ayrıştırılmış bir sistemin yerine geçmez.',
      'A barrier glued straight onto the existing wall, or wool on its own, does not replace a decoupled system.',
    ),
    drawing: {
      id: 'wool-barrier',
      alt: t(
        'Katmanları kademeli açılmış duvar kesiti: mevcut duvar, mineral yün dolgulu boşluk, birinci levha, ek yeri bindirmeli bariyer ve ikinci levha.',
        'Wall section with its layers cut back in steps: existing wall, cavity with mineral wool, first board, barrier with an overlapped joint, second board.',
      ),
      parts: [
        t('Mevcut duvar', 'Existing wall'),
        t('Boşlukta mineral yün: yutar', 'Mineral wool in the cavity: absorbs'),
        t('Birinci levha', 'First board'),
        t('Ses bariyeri, bindirmeli ek: kütle ve sönüm', 'Sound barrier with overlapped joint: mass and damping'),
        t('İkinci levha', 'Second board'),
      ],
    },
    doors: ['building', 'mechanical'],
    terms: [term.insulationVsAbsorption],
  },
  {
    id: 'floating-floor',
    slug: 'yuzer-doseme',
    title: t('Yüzer döşeme', 'Floating floor'),
    purpose: t(
      'Ayak sesi, sandalye ve düşen eşya gibi darbelerin taşıyıcı döşemeye geçişini kaynağında azaltmak için.',
      'To reduce impacts such as footsteps, chairs and dropped objects entering the structural slab, at the source.',
    ),
    principle: t(
      'Şap, elastik bir katman üzerinde durur ve yapının hiçbir yerine rijit değmez. Darbenin enerjisi şap ve elastik katmanda karşılanır, döşemeye daha azı geçer. Kenar bandı aynı ayrımı duvar boyunca sürdürür.',
      'The screed rests on a resilient layer and touches the structure rigidly nowhere. The impact is taken up by the screed and the resilient layer, and less of it enters the slab. The edge strip continues the same separation along the walls.',
    ),
    watchOuts: [
      t('Ayırıcı örtünün altına kaçan şap, elastik katmanı köprüler.', 'Screed that runs under the separating sheet bridges the resilient layer.'),
      t('Kenar bandı kaplama bittikten sonra kesilir; süpürgelik zemine sıkışmaz.', 'The edge strip is trimmed after the floor finish is laid; the skirting does not press on the floor.'),
      t('Boru ve kapı eşiği geçişlerinde de aynı ayrım korunur.', 'The same separation is kept at pipe penetrations and door thresholds.'),
    ],
    limit: t(
      'Kot ve taşıyıcı döşemenin yükü yeterli olmalıdır. Üst kata müdahale edilemiyorsa alttan yapılan elastik askılı tavan değerlendirilir; o durumda duvarlardan inen ses azalmaz.',
      'The floor level and the capacity of the slab must allow it. If the flat above cannot be treated, a resiliently hung ceiling below is considered; sound coming down the walls is then not reduced.',
    ),
    drawing: {
      id: 'floating-floor',
      alt: t(
        'Duvar dibinde yüzer döşeme kesiti: taşıyıcı döşeme, elastik katman, ayırıcı örtü, şap ve kaplama; duvar boyunca kenar bandı.',
        'Section of a floating floor at a wall: structural slab, resilient layer, separating sheet, screed and finish, with an edge strip along the wall.',
      ),
      parts: [
        t('Kaplama ve yüzer şap', 'Floor finish and floating screed'),
        t('Ayırıcı örtü', 'Separating sheet'),
        t('Elastik darbe yalıtım katmanı', 'Resilient impact layer'),
        t('Kenar bandı', 'Edge strip'),
        t('Taşıyıcı döşeme', 'Structural slab'),
      ],
    },
    doors: ['building', 'commercial'],
    terms: [term.floatingFloor, term.edgeStrip],
  },
  {
    id: 'spring-base',
    slug: 'yayli-makine-kaidesi',
    title: t('Yaylı izolatörlü makine kaidesi', 'Machine base on spring isolators'),
    purpose: t(
      'Pompa, kompresör, fan ve benzeri ekipmanın titreşimini taşıyıcı döşemeden ayırmak için.',
      'To separate the vibration of pumps, compressors, fans and similar equipment from the structural slab.',
    ),
    principle: t(
      'Ekipman, atalet kaidesiyle birlikte yaylar üzerinde durur. Yaylar, sistemin doğal frekansı makinenin çalışma frekansının yeterince altında kalacak şekilde seçilir. Kaidenin kütlesi hareketi küçültür ve ağırlık merkezini alçaltır; yay altındaki elastomer, çelik yaydan geçebilen yüksek frekansları azaltır.',
      'The equipment stands on springs together with its inertia base. The springs are chosen so that the natural frequency of the system stays well below the operating frequency of the machine. The mass of the base reduces movement and lowers the centre of gravity; the elastomer under the spring reduces the high frequencies that can pass through the steel.',
    ),
    watchOuts: [
      t('Doğal frekans çalışma devrine yaklaşırsa titreşim azalmaz, büyür.', 'If the natural frequency comes close to the running speed, vibration grows instead of falling.'),
      t('Rijit boru, sert elektrik borusu ya da kaide altında kalan moloz izolatörü devre dışı bırakır.', 'A rigid pipe, a stiff conduit or debris left under the base bypasses the isolator.'),
      t('Değişken devirli ekipmanda en düşük devir de kontrol edilir.', 'With variable-speed equipment, the lowest speed is checked too.'),
    ],
    limit: t(
      'Titreşimin döşemeye geçişini azaltır, makinenin havaya yaydığı sesi azaltmaz. Onun için kabin, yutucu yüzey ya da duvar yalıtımı gerekir.',
      'It reduces vibration entering the slab, not the sound the machine radiates into the air. That calls for an enclosure, absorbent surfaces or wall insulation.',
    ),
    drawing: {
      id: 'spring-base',
      alt: t(
        'Atalet kaidesi üzerindeki pompa ve motorun kesiti: kaide yaylı izolatörlerle döşemeden ayrılmış, boru esnek bağlantıyla pompaya bağlanmış.',
        'Section of a pump and motor on an inertia base: spring isolators separate the base from the slab, and the pipe connects to the pump through a flexible connector.',
      ),
      parts: [
        t('Ekipman: pompa ve motor', 'Equipment: pump and motor'),
        t('Atalet kaidesi', 'Inertia base'),
        t('Yaylı izolatör ve elastomer altlık', 'Spring isolator with elastomer pad'),
        t('Boruda esnek bağlantı', 'Flexible connector on the pipe'),
        t('Taşıyıcı döşeme', 'Structural slab'),
      ],
    },
    doors: ['mechanical'],
    terms: [term.naturalFrequency, term.mountTypes],
  },
  {
    id: 'pipe-hangers',
    slug: 'boru-askilari',
    title: t('Boru askısı ve geçişlerinde titreşim kontrolü', 'Vibration control at pipe hangers and penetrations'),
    purpose: t(
      'Boru boyunca ilerleyen titreşimin askılardan ve duvar geçişlerinden yapıya aktarılmasını azaltmak için.',
      'To reduce vibration travelling along a pipe from entering the structure at hangers and wall penetrations.',
    ),
    principle: t(
      'Borunun yapıya dokunduğu her nokta ayrı bir iletim yoludur. Askı çubuğuna yaylı ya da elastomerik eleman, kelepçeye elastomer astar konur. Duvar geçişinde boru yapıya değmez; aralık esnek dolguyla kapatılır. Borunun kendi yaydığı ses için hat ceketlenir.',
      'Every point where the pipe touches the structure is a separate transmission path. A spring or elastomeric element goes into the hanger rod and an elastomer liner into the clamp. At the wall the pipe does not touch the structure; the gap is closed with a flexible filling. The noise the pipe itself radiates is treated by lagging the line.',
    ),
    watchOuts: [
      t('Makineye yakın ilk askılar en çok titreşimi taşır; önce onlar ele alınır.', 'The first hangers next to the machine carry the most vibration; they are treated first.'),
      t('Askı, su dolu borunun ağırlığına göre seçilir.', 'The hanger is chosen for the weight of the pipe when full.'),
      t('Yangın bölmesi geçişinde akustik dolgu, yangın durdurucu detayla birlikte çözülür.', 'Where a pipe crosses a fire compartment, the acoustic filling is resolved together with the fire-stopping detail.'),
    ],
    limit: t(
      'Boru ceketi hattan yayılan sesi azaltır, askılardan geçen titreşimi azaltmaz. İkisi birlikte değerlendirilir.',
      'Lagging reduces the noise radiated by the line, not the vibration passing through the hangers. The two are assessed together.',
    ),
    drawing: {
      id: 'pipe-hangers',
      alt: t(
        'Tavandan yaylı askılarla taşınan borunun kesiti: elastomer astarlı kelepçe, boru üzerinde ceket ve duvara değmeden geçen boru.',
        'Section of a pipe hung from the ceiling on spring hangers: elastomer-lined clamp, lagging on the pipe, and the pipe passing through the wall without touching it.',
      ),
      parts: [
        t('Yaylı ya da elastomerik askı', 'Spring or elastomeric hanger'),
        t('Elastomer astarlı kelepçe', 'Elastomer-lined clamp'),
        t('Boru ceketi: yutucu katman ve ağır dış yüzey', 'Pipe lagging: absorbent layer and heavy outer skin'),
        t('Elastik duvar geçişi', 'Resilient wall penetration'),
      ],
    },
    doors: ['mechanical', 'building'],
    terms: [term.structureBorne],
  },
  {
    id: 'enclosure-silencer',
    slug: 'akustik-kabin-ve-susturucu',
    title: t('Akustik kabin, havalandırma ve susturucu', 'Acoustic enclosure, ventilation and silencer'),
    purpose: t(
      'Makinenin havaya yaydığı sesi çevrelerken ekipmanın soğumasını ve bakımını sürdürmek için.',
      'To enclose the sound a machine radiates into the air while keeping it cooled and serviceable.',
    ),
    principle: t(
      'Kabin panelinin dış yüzü kütle, iç yüzü yutucu katmandır. Yutucu katman, kapalı hacimde sesin birikmesini azaltır. Soğutma havası alttan girer, ısınan hava karşı üst köşeden çıkar; iki açıklık da susturucudan geçer.',
      'The outer face of the panel provides mass, the inner face absorption. The absorbent layer limits the build-up of sound inside the closed volume. Cooling air enters low and the warm air leaves high on the opposite side; both openings pass through a silencer.',
    ),
    watchOuts: [
      t('Hava miktarı ekipmanın ısı yüküne göre hesaplanır; susturucu basınç kaybı fan seçimine eklenir.', 'The air volume is calculated from the heat load; the pressure loss of the silencers is added when the fan is chosen.'),
      t('Kapı contası, kablo ve boru geçişleri sızdırmaz yapılır.', 'Door seals and cable and pipe penetrations are made airtight.'),
      t('Kabin makineye değmez; makinenin titreşim izolasyonu ayrıca yapılır.', 'The enclosure does not touch the machine; the machine gets its own vibration isolation.'),
    ],
    limit: t(
      'Titreşim döşemeden geçiyorsa kabin tek başına yeterli olmaz. Egzoz hattı ayrı bir susturucu gerektirir.',
      'If vibration travels through the slab, an enclosure alone is not enough. An exhaust line needs its own silencer.',
    ),
    drawing: {
      id: 'enclosure-silencer',
      alt: t(
        'Akustik kabin kesiti: izolatörler üzerindeki makine, içi yutucu kaplı kabin, altta hava giriş susturucusu, karşı üstte hava çıkış susturucusu.',
        'Section of an acoustic enclosure: a machine on isolators, a cabin lined with absorbent material, an air inlet silencer low down and an outlet silencer high on the opposite side.',
      ),
      parts: [
        t('Kabin paneli: dışta kütle, içte yutucu', 'Enclosure panel: mass outside, absorption inside'),
        t('Hava giriş susturucusu', 'Air inlet silencer'),
        t('Hava çıkış susturucusu ve fan', 'Air outlet silencer and fan'),
        t('İzolatör üzerindeki ekipman', 'Equipment on isolators'),
        t('Kabin altında elastik bant', 'Resilient strip under the enclosure'),
      ],
    },
    doors: ['mechanical'],
    terms: [term.weakLinks],
  },
  {
    id: 'flanking-paths',
    slug: 'ses-koprusu-ve-dolayli-iletim',
    title: t('Ses köprüsü ve dolaylı iletim yolları', 'Sound bridges and flanking paths'),
    purpose: t(
      'Duvar yalıtıldığı hâlde sesin neden duyulmaya devam ettiğini anlamak ve doğru yüzeyi seçmek için.',
      'To understand why sound is still heard after a wall has been insulated, and to choose the right surface.',
    ),
    principle: t(
      'Ses yalnızca ortak duvardan geçmez. Kesintisiz döşeme ve tavan titreşir ve sesi yan odada yeniden yayar. Rijit bir bağlantı katmanları köprüler, küçük bir aralık ise havayı doğrudan geçirir. Toplam sonucu çoğu zaman bu yolların en zayıfı belirler.',
      'Sound does not pass only through the shared wall. A continuous floor or ceiling vibrates and radiates the sound again in the next room. A rigid connection bridges the layers, and a small gap lets air straight through. The weakest of these paths often decides the overall result.',
    ),
    watchOuts: [
      t('Önce hangi yolun baskın olduğu belirlenir, sonra yüzey seçilir.', 'First the dominant path is identified, then the surface is chosen.'),
      t('Bölme duvar asma tavanın üstünde de taşıyıcı döşemeye kadar sürer.', 'The partition continues above the suspended ceiling up to the structural slab.'),
      t('Kaplama, yan duvar ve döşeme birleşimlerinde kesintisiz sızdırmazlıkla biter.', 'The lining ends with continuous airtightness where it meets side walls and floor.'),
    ],
    limit: t(
      'Dolaylı yolların tümü sonradan kapatılamayabilir. Hangi iyileşmenin gerçekçi olduğu keşif ve gerektiğinde ölçümle değerlendirilir.',
      'Not every flanking path can be closed afterwards. What improvement is realistic is assessed in a survey and, where needed, by measurement.',
    ),
    drawing: {
      id: 'flanking-paths',
      alt: t(
        'Yan yana iki odanın kesiti: ses, yalıtımlı duvardan doğrudan, tavandan ve döşemeden dolaylı, duvar dibindeki aralıktan ise sızarak geçiyor.',
        'Section of two adjacent rooms: sound passes directly through the insulated wall, indirectly through the ceiling and the floor, and leaks through a gap at the foot of the wall.',
      ),
      parts: [
        t('Doğrudan yol: ortak duvar', 'Direct path: the shared wall'),
        t('Dolaylı yol: tavan döşemesi', 'Flanking path: the ceiling slab'),
        t('Dolaylı yol: taban döşemesi', 'Flanking path: the floor slab'),
        t('Sızıntı: aralık, priz ya da geçiş', 'Leak: gap, socket or penetration'),
      ],
    },
    doors: ['building', 'commercial'],
    terms: [term.soundBridge, term.airborneImpact],
  },
];
