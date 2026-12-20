import type { DoorInput, LocalizedString } from '@zarf/schemas';
import { doorTerms as term } from './door-terms';
import { doorFaqs } from './faqs';
import { t } from './helpers';

/**
 * The five lobby doors (brief v3 §2, §5; ADR-0013) and their 7-block page (ADR-0017).
 * Ids are stable keys: `engineering` is the Studio & Cinema door. Copy comes from brief
 * §5 and §6 only; no figures, thickness, dB values or experience claims (§1, §12, S43).
 * Door × building-type `variants` are drafts from §6 waiting for technical review:
 * TODO(client S42). Phase 2: "Doors" collection in the CMS.
 */

/** Brief §4.6: the four process steps, same titles on every door. */
const step = {
  survey: t('Yerinde keşif ve ölçüm', 'On-site survey and measurement'),
  design: t('Katman kurgusu ve hesap', 'Layer build-up and calculation'),
  install: t('Temiz ve planlı uygulama', 'Clean, planned installation'),
  verify: t('Sonucu doğrulama', 'Verifying the result'),
};

/**
 * "Ne vaat ederiz, ne etmeyiz" (brief §5 block 6), built from the principles in brief §1.
 * The team sentence is the brief's own wording: TODO(client S14, S16) confirm it is true today.
 */
const promise = {
  survey: t('Sesin türünü ve yolunu yerinde inceler, ölçeriz.', 'We inspect and measure the type and path of the noise on site.'),
  layers: t('Yapınıza uygun katman kurgusu öneririz.', 'We propose a layer build-up that suits your building.'),
  team: t(
    'Keşif, ölçüm ve uygulamayı kendimiz yürütürüz. Gerektiğinde konusunda uzman çözüm ortaklarıyla çalışırız.',
    'We run the survey, measurement and installation ourselves. Where needed, we work with specialist partners.',
  ),
  check: t('Sonucu sizinle birlikte kontrol ederiz.', 'We check the result together with you.'),
  noSilence: t('Sıfır ses ya da garantili sessizlik vaat etmeyiz.', 'We do not promise zero noise or guaranteed silence.'),
  noPhonePrice: t('Yapıyı görmeden telefonda sabit fiyat vermeyiz.', 'We do not give a fixed price over the phone without seeing the building.'),
  noFigures: t('Ölçmeden dB rakamı ya da kesin sonuç yazmayız.', 'We do not quote dB figures or exact results without measuring.'),
  noAccreditation: t(
    'Kendi yerinde ölçümümüzü “akredite ölçüm” diye sunmayız.',
    'We do not present our own on-site measurement as an “accredited measurement”.',
  ),
} satisfies Record<string, LocalizedString>;

const standardPromise = {
  will: [promise.survey, promise.layers, promise.team, promise.check],
  wont: [promise.noSilence, promise.noPhonePrice, promise.noFigures, promise.noAccreditation],
};

const doorList: DoorInput[] = [
  {
    id: 'homeowners',
    slug: 'ev-konut',
    order: 0,
    icon: 'home',
    label: t('Ev & Konut', 'Home & Residential'),
    teaser: t(
      'Komşu, üst kat ya da dışarıdan gelen ses: tavan ve döşeme katman kurgusu, duvarda kütle ve ayrık katman, ses köprülerinin tespiti.',
      'Noise from neighbours, upstairs or outside: ceiling and floor build-ups, mass and decoupled layers on walls, finding sound bridges.',
    ),
    hero: {
      title: t('Komşudan, üst kattan ya da dışarıdan gelen ses mi?', 'Noise from the neighbours, upstairs or outside?'),
      subtitle: t(
        'Sesin nereden ve nasıl geldiğini birlikte bulalım. Yapınıza uygun katmanlarla, evinizi koruyarak çözelim.',
        'Let’s find out together where the noise comes from and how. Then we solve it with layers that suit your building, while protecting your home.',
      ),
    },
    problems: [
      { id: 'footsteps', icon: 'footprints', title: t('Üst kat ayak sesi', 'Footsteps from upstairs'), summary: t('Topuk sesi, sandalye çekme, düşen eşya.', 'Heels, dragging chairs, dropped objects.') },
      { id: 'neighbour-wall', icon: 'brick-wall', title: t('Komşu duvarından konuşma, müzik, TV', 'Voices, music or TV through the party wall'), summary: t('Komşunun sesi duvardan geçiyor.', 'The neighbour’s sound comes through the wall.') },
      { id: 'under-floor', icon: 'square-stack', title: t('Zemin ve parke altı', 'Under the floor and parquet'), summary: t('Sizin adımlarınız alt kata gidiyor ya da zemin ses yapıyor.', 'Your footsteps reach downstairs, or the floor itself is noisy.') },
      { id: 'lift-plumbing', icon: 'droplets', title: t('Asansör ve tesisat sesi', 'Lift and plumbing noise'), summary: t('Asansör, gider borusu ve su tesisatından gelen ses.', 'Noise from the lift, drain pipes and water lines.') },
    ],
    cause: {
      text: t(
        'Ayak sesi ve düşen eşya doğrudan yapıya çarpar, yapı titreşir ve ses alt kata yayılır: buna darbe sesi denir. Konuşma, müzik ve TV ise havada yayılır, duvarı titreştirerek geçer. Ses çoğu zaman sert bir bağlantı ya da küçük bir sızıntıyla yalıtımı atlayarak gelir.',
        'Footsteps and dropped objects hit the structure directly; it vibrates and the sound spreads downstairs. This is impact noise. Speech, music and TV travel through the air and pass by making the wall vibrate. Often the sound skips the insulation through a rigid connection or a small leak.',
      ),
      terms: [term.airborneImpact, term.soundBridge],
      diagram: 'floor-ceiling',
      parts: [
        { label: t('Darbe sesi döşemeye geçer', 'Impact noise enters the slab'), term: term.airborneImpact },
        { label: t('Yüzer şap', 'Floating screed'), term: term.floatingFloor },
        { label: t('Kenar bandı', 'Edge strip'), term: term.edgeStrip },
        { label: t('Elastik askılı tavan', 'Resiliently hung ceiling') },
        { label: t('Duvarda ayrık katman', 'Decoupled wall layer'), term: term.massSpringMass },
      ],
    },
    approach: t(
      'Önce sesin türünü ve yolunu buluruz. Darbe sesine tavan ve döşeme katman kurgusu (yüzer şap, elastik askılı tavan), komşu duvarına kütle ve ayrık katman uygularız. Ses köprülerini keşifte tespit ederiz.',
      'First we find the type and path of the noise. For impact noise we use ceiling and floor build-ups (floating screed, resiliently hung ceiling); for the party wall, mass and a decoupled layer. We find sound bridges during the survey.',
    ),
    variants: {
      concrete: {
        cause: t(
          'Betonarme kütleli olduğu için havadan gelen sesi iyi tutar. Ama yapı sert olduğu için ayak sesi ve titreşim döşeme ve duvarlardan kolayca yayılır. Tesisat, priz kutuları ve kapı/pencere de sesi geçirir.',
          'Concrete has a lot of mass, so it holds back airborne sound well. But the structure is stiff, so footsteps and vibration spread easily through floors and walls. Services, socket boxes and doors/windows also let sound through.',
        ),
        approach: t(
          'Ayak sesine yüzer şap ve darbe yalıtım katmanı ya da alt katta elastik askılı tavan uygularız. Kenar bantları ve tesisat geçişlerinin yalıtımıyla ses köprülerini keseriz. Şap duvara temas ederse yüzer sistemin faydası azalır.',
          'For footsteps we use a floating screed with an impact layer, or a resiliently hung ceiling below. Edge strips and insulated service penetrations cut the sound bridges. If the screed touches the wall, the floating system loses its benefit.',
        ),
      },
      'light-steel': {
        cause: t(
          'Hafif çelikte duvar ve döşemenin kütlesi az olduğu için özellikle bas sesler ve ayak sesi kolay geçer.',
          'In light steel, walls and floors have little mass, so bass sounds and footsteps in particular pass easily.',
        ),
        approach: t(
          'Çok katlı kaplamayla kütle ekler, profilleri ayrıştırır, boşluğu mineral yünle doldurur ve hafif yüzer döşeme kurarız. Eklenen ağırlık için taşıyıcı sistem kontrolü gerekir. Bu kontrol gerektiğinde statik hesap yetkinliği olan bir uzmanla birlikte yürütülür.',
          'We add mass with multi-layer boarding, decouple the studs, fill the cavity with mineral wool and lay a lightweight floating floor. The added weight needs a check of the structure, carried out where needed with a specialist who does structural calculations.',
        ),
      },
      'timber-clt': {
        cause: t('Ahşap ve CLT hafif yapıya benzer: düşük frekanslı darbe sesi, yani ayak sesi kritiktir.', 'Timber and CLT behave like lightweight construction: low-frequency impact noise, i.e. footsteps, is critical.'),
        approach: t(
          'Kütle ve elastik ayrışmayı birlikte kullanırız: yüzer döşeme ve ayrık tavan. Nem ve hareket payı gibi ahşaba özgü konuları detaylarda göz önünde bulundururuz.',
          'We combine mass and resilient decoupling: a floating floor and a decoupled ceiling. Timber-specific issues such as moisture and movement allowance are taken into account in the details.',
        ),
      },
      'masonry-aac': {
        cause: t(
          'Duvardan geçen ses malzemeye ve derz/ek yerlerine bağlıdır. Gazbeton hafif olduğu için tek başına yüksek yalıtım sağlamaz.',
          'Sound through the wall depends on the material and on its joints. AAC is light, so on its own it does not insulate highly.',
        ),
        approach: t('Ek yerlerini kapatır, ek kütle katmanı ve ayrık iskeletli kaplama ekleriz.', 'We seal the joints and add a mass layer and a lining on a separate frame.'),
      },
    },
    solutions: [
      {
        id: 'floating-screed',
        icon: 'layers',
        title: t('Yüzer şap', 'Floating screed'),
        summary: t('Ayak sesini kaynağında, döşemede keser.', 'Stops footsteps at the source, in the floor.'),
        detail: t(
          'Taşıyıcı döşemenin üzerine darbe yalıtım levhası, ayırıcı örtü ve şap serilir. Kenar bandı şabın duvara değmesini engeller. Ses üst kattan geliyorsa en etkili yer üst katın zeminidir.',
          'An impact insulation board, a separating sheet and screed are laid on the structural slab. An edge strip keeps the screed off the walls. If the noise comes from upstairs, the most effective place is the upstairs floor.',
        ),
        terms: [term.floatingFloor, term.edgeStrip],
      },
      {
        id: 'resilient-ceiling',
        icon: 'panel-top',
        title: t('Elastik askılı tavan', 'Resiliently hung ceiling'),
        summary: t('Üst kat sesine karşı, sizin tavanınızdan uygulanır.', 'Installed on your own ceiling, against noise from upstairs.'),
        detail: t(
          'Mevcut tavana elastik askılarla bağlanan ek bir tavan ve boşlukta emici dolgu. Ne kadar yer kaplayacağı tavan yüksekliğine göre keşifte belirlenir.',
          'An extra ceiling attached to the existing one with resilient hangers, with absorbent infill in the cavity. How much height it takes is decided during the survey, based on the ceiling height.',
        ),
        terms: [term.massSpringMass],
      },
      {
        id: 'decoupled-wall',
        icon: 'brick-wall',
        title: t('Duvarda kütle ve ayrık katman', 'Mass and a decoupled layer on the wall'),
        summary: t('Komşu duvarının önüne, mevcut duvara sert bağlanmayan ağır bir katman.', 'A heavy layer in front of the party wall, not rigidly fixed to it.'),
        detail: t(
          'İki ağır katman arasında boşluk ve mineral yün: kütle-yay-kütle. Katmanlar vida ya da profille sert bağlanırsa avantaj kaybolur.',
          'A cavity with mineral wool between two heavy layers: mass-spring-mass. If the layers are rigidly joined by screws or studs, the advantage is lost.',
        ),
        terms: [term.massSpringMass, term.soundBridge],
      },
      {
        id: 'sound-bridges',
        icon: 'activity',
        title: t('Ses köprülerinin tespiti', 'Finding sound bridges'),
        summary: t('Karşılıklı priz kutuları, yalıtımsız boru geçişi, duvara değen şap.', 'Back-to-back sockets, uninsulated pipe penetrations, screed touching the wall.'),
        detail: t(
          'Küçük bir ses köprüsü bile pahalı bir yalıtımın etkisini ciddi biçimde azaltabilir. Bu yüzden keşifte önce bunları ararız.',
          'Even a small sound bridge can seriously reduce the effect of expensive insulation. That is why we look for them first during the survey.',
        ),
        terms: [term.soundBridge],
      },
      {
        id: 'services',
        icon: 'droplets',
        title: t('Tesisat geçişleri', 'Service penetrations'),
        summary: t('Boru ve gider geçişlerinin yalıtımı, askılarda elastik bağlantı.', 'Insulated pipe and drain penetrations, resilient connections on hangers.'),
      },
    ],
    // Hidden until the client decides (S23); kept so the decision is a one-line change.
    showPackages: false,
    packages: [
      {
        id: 'economic',
        name: t('Ekonomik Paket', 'Essential Package'),
        summary: t('Tek duvar veya tavan için hızlı ve bütçe dostu çözüm.', 'A fast, budget-friendly fix for one wall or ceiling.'),
        durationDays: { min: 1, max: 2 },
        features: [
          t('Ücretsiz ön değerlendirme', 'Free initial assessment'),
          t('Tek yüzey uygulaması', 'One surface treated'),
          t('Toz kontrollü, temiz çalışma', 'Dust-controlled, clean work'),
        ],
        highlighted: false,
      },
      {
        id: 'optimum',
        name: t('Optimum Paket', 'Optimum Package'),
        summary: t('Odanın tamamı için duvar + tavan birlikte, en dengeli sonuç.', 'Walls and ceiling together for the whole room — the best balance.'),
        durationDays: { min: 3, max: 5 },
        features: [
          t('Yerinde keşif ve ölçüm', 'On-site survey and measurement'),
          t('Duvar + tavan sistemi', 'Wall + ceiling system'),
          t('Elektrik/priz uyarlamaları dahil', 'Socket and switch adjustments included'),
          t('İş sonu temizlik', 'Final clean-up'),
        ],
        highlighted: true,
      },
    ],
    process: [
      { title: step.survey, body: t('Evinize gelir, sesin türünü ve yolunu yerinde inceler, ölçeriz.', 'We visit your home and inspect and measure the type and path of the noise.') },
      { title: step.design, body: t('Yapınıza ve oda ölçülerinize uygun katmanları, gereken en az kalınlıkla seçeriz.', 'We choose layers for your building and room size, with the least thickness needed.') },
      { title: step.install, body: t('Eşyalarınızı koruyarak, planlanan günlerde temiz çalışırız.', 'We protect your belongings and work cleanly on the planned days.') },
      { title: step.verify, body: t('İş sonunda sonucu birlikte kontrol eder, gerektiğinde ölçeriz.', 'At the end we check the result together and measure where needed.') },
    ],
    promise: standardPromise,
    formId: 'homeowners-v1',
  },
  {
    id: 'mechanical',
    slug: 'mekanik-endustriyel',
    order: 1,
    icon: 'cog',
    label: t('Mekanik & Endüstriyel', 'Mechanical & Industrial'),
    teaser: t(
      'Makine sesi ve titreşimi binaya nasıl geçiyor? Elastomerik ve yaylı takoz, atalet tabanı, esnek bağlantılar, boru ve kanal askıları.',
      'How do machine noise and vibration get into the building? Elastomeric and spring mounts, inertia bases, flexible connections, pipe and duct hangers.',
    ),
    hero: {
      title: t('Makine sesi ve titreşimi binaya nasıl geçiyor?', 'How do machine noise and vibration get into the building?'),
      subtitle: t(
        'Hidrofor, jeneratör, chiller ve üretim makinelerinin titreşimini kaynağında ayırıyoruz. Takoz seçimi makinenin ağırlığına ve devrine göre hesaplanır, tahminle yapılmaz.',
        'We isolate the vibration of booster pumps, generators, chillers and production machines at the source. Mounts are selected by calculation from machine weight and speed, never by guesswork.',
      ),
    },
    problems: [
      { id: 'booster-pump', icon: 'droplets', title: t('Hidrofor', 'Booster pump'), summary: t('Pompa devreye girip çıkarken yapıya geçen tık ve uğultu.', 'Knocks and hum passed into the structure when the pump cycles.') },
      { id: 'generator', icon: 'zap', title: t('Jeneratör', 'Generator'), summary: t('Gövde, egzoz ve havalandırmadan gelen ses ve titreşim.', 'Noise and vibration from the casing, exhaust and ventilation.') },
      { id: 'chiller', icon: 'fan', title: t('Chiller ve klima santrali', 'Chiller and air handling unit'), summary: t('Çatı ve teras ekipmanlarının sürekli uğultusu ve titreşimi.', 'Constant hum and vibration from roof and terrace plant.') },
      { id: 'production-machine', icon: 'factory', title: t('Üretim makinesi', 'Production machine'), summary: t('Pres, kompresör, fan ve pompaların yapıya aktardığı titreşim.', 'Vibration passed into the building by presses, compressors, fans and pumps.') },
    ],
    cause: {
      text: t(
        'Makine, pompa ve jeneratör kendi hareketini bağlı olduğu yapıya mekanik olarak aktarır. Bu titreşim yapı boyunca ilerler ve başka katlarda ya da odalarda ses olarak duyulur. Makineye bağlı borular ve kanallar da titreşimi taşır.',
        'Machines, pumps and generators pass their own movement mechanically into the structure they are fixed to. The vibration travels through the building and is heard as sound on other floors or in other rooms. Pipes and ducts connected to the machine carry the vibration too.',
      ),
      terms: [term.structureBorne, term.naturalFrequency],
      diagram: 'machine-isolation',
      parts: [
        { label: t('Titreşim kaynağı', 'Vibration source'), term: term.structureBorne },
        { label: t('Takoz', 'Isolator (mount)'), term: term.mount },
        { label: t('Atalet tabanı', 'Inertia base') },
        { label: t('Esnek bağlantı ve askı', 'Flexible connection and hanger') },
      ],
    },
    approach: t(
      'Kaynağı yapıdan ayırırız: elastomerik ya da yaylı takoz, atalet kasnağı/taban, esnek bağlantılar, boru ve kanal askıları. Takoz seçimini makinenin ağırlığına ve devrine göre hesaplarız.',
      'We separate the source from the structure: elastomeric or spring mounts, an inertia base, flexible connections, pipe and duct hangers. Mounts are selected by calculation from the machine’s weight and speed.',
    ),
    variants: {
      concrete: {
        cause: t(
          'Betonarme havadan gelen sesi iyi tutar. Ama sert yapı makine titreşimini yan yollar üzerinden diğer katlara taşır; tesisat sesi de bu yolla yayılır.',
          'Concrete holds back airborne sound well. But the stiff structure carries machine vibration to other floors through flanking paths, and services noise spreads the same way.',
        ),
        approach: t(
          'Kaynakta takoz ve gerektiğinde atalet tabanı kullanırız. Tesisat geçişlerini ve boru askılarını yalıtarak yan yolları keseriz.',
          'We use mounts at the source and, where needed, an inertia base. Insulating service penetrations and pipe hangers cuts the flanking paths.',
        ),
      },
      'light-steel': {
        cause: t('Hafif çelikte kütle az olduğu için özellikle düşük frekanslı makine sesi zor tutulur.', 'Light steel has little mass, so low-frequency machine noise in particular is hard to hold back.'),
        approach: t(
          'Öncelik makineyi takozla yapıdan ayırmaktır. Ek kütle ve elastik bağlantılar taşıyıcı sistem kontrolüyle birlikte planlanır.',
          'The priority is to separate the machine from the structure with mounts. Added mass and resilient connections are planned together with a check of the structure.',
        ),
      },
      'steel-frame': {
        cause: t('Çelik karkasta ses ve titreşim çelik elemanlar üzerinden uzağa taşınır.', 'In a steel frame, sound and vibration travel far through the steel members.'),
        approach: t(
          'Elastik mesnet ve takoz kullanır, bağlantı noktalarında ayrıştırma yaparız. Makine ve ekipman titreşimi için doğal frekans hesabı gerekir.',
          'We use resilient bearings and mounts and decouple the connection points. Machine and equipment vibration requires a natural frequency calculation.',
        ),
      },
      'prefab-panel': {
        cause: t('Prefabrik ve sandviç panel yapılarda sorun çoğunlukla panel birleşimleri ve makine titreşimidir.', 'In prefab and sandwich panel buildings the issues are mostly panel joints and machine vibration.'),
        approach: t('Makine izolasyonu, birleşim detayları ve gerektiğinde ek kütle.', 'Machine isolation, joint details and, where needed, added mass.'),
      },
    },
    solutions: [
      {
        id: 'mounts',
        icon: 'anchor',
        title: t('Elastomerik ve yaylı takoz', 'Elastomeric and spring mounts'),
        summary: t('Makineyi taşıyıcı yapıdan ayıran elastik elemanlar.', 'Resilient elements that separate the machine from the structure.'),
        detail: t(
          'Elastomerik takozlar genellikle orta ve yüksek frekanslı titreşime, yaylı takozlar düşük doğal frekans gereken ağır ve düşük devirli ekipmana uygundur. Hangisinin uygun olduğu makine ve ortam hesabıyla belirlenir.',
          'Elastomeric mounts usually suit mid- and high-frequency vibration; spring mounts suit heavy, slow-running equipment that needs a low natural frequency. Which one fits is decided by calculating the machine and its surroundings.',
        ),
        terms: [term.mount, term.mountTypes, term.naturalFrequency],
      },
      {
        id: 'inertia-base',
        icon: 'square-stack',
        title: t('Atalet kasnağı / taban', 'Inertia base'),
        summary: t('Takozlar üzerinde duran, makineye kütle ekleyen taban.', 'A base on the mounts that adds mass to the machine.'),
        detail: t('Gerekip gerekmediği makine hesabıyla belirlenir.', 'Whether one is needed is decided by calculating the machine.'),
      },
      {
        id: 'flexible-connections',
        icon: 'waves',
        title: t('Esnek bağlantılar', 'Flexible connections'),
        summary: t('Makineye bağlanan boru ve kanallarda titreşimin yapıya geçmesini keser.', 'Stop vibration passing into the building along connected pipes and ducts.'),
        detail: t(
          'Takozla ayrılan makine sert bir boruyla yapıya bağlı kalırsa titreşim o yoldan geçer.',
          'If a machine on mounts stays rigidly connected to the building by a pipe, vibration passes along it.',
        ),
        terms: [term.soundBridge],
      },
      {
        id: 'hangers',
        icon: 'wind',
        title: t('Boru ve kanal askıları', 'Pipe and duct hangers'),
        summary: t('Boru ve kanalları yapıya elastik askılarla bağlar.', 'Fix pipes and ducts to the structure with resilient hangers.'),
        detail: t('Titreşim borular boyunca uzağa taşınabilir. Askı ve geçiş noktaları bu yüzden yalıtılır.', 'Vibration can travel far along pipes. That is why hangers and penetrations are insulated.'),
        terms: [term.structureBorne],
      },
    ],
    note: t(
      'Takoz seçimi makine ağırlığı ve devrine göre hesaplanır. Bu yüzden burada rakam vermiyoruz.',
      'Mounts are selected by calculation from the machine’s weight and speed. That is why we give no figures here.',
    ),
    packages: [],
    process: [
      { title: step.survey, body: t('Kaynağı, çalışma düzenini ve titreşimin yolunu yerinde inceler, ölçeriz.', 'We inspect and measure the source, its operating pattern and the vibration path on site.') },
      { title: step.design, body: t('Takoz ve bağlantı seçimini makinenin ağırlığına ve devrine göre hesaplarız.', 'We calculate the mounts and connections from the machine’s weight and speed.') },
      { title: step.install, body: t('Duruşları bina yönetimi ya da vardiya planıyla birlikte planlarız.', 'Shutdowns are planned with building management or around shifts.') },
      { title: step.verify, body: t('Uygulama sonrası kontrol eder, gerektiğinde yeniden ölçeriz.', 'We check after installation and measure again where needed.') },
    ],
    promise: {
      will: standardPromise.will,
      wont: [
        promise.noSilence,
        t('Takozu tahminle, hesapsız seçmeyiz.', 'We never pick a mount by guesswork, without calculation.'),
        promise.noPhonePrice,
        promise.noAccreditation,
      ],
    },
    formId: 'mechanical-v1',
  },
  {
    id: 'projects',
    slug: 'insaat-projeler',
    order: 2,
    icon: 'building-2',
    label: t('İnşaat Aşaması & Projeler', 'Construction Stage & Projects'),
    teaser: t(
      'En doğru ve ucuz yalıtım, bina yapılırken yapılır. Taşıyıcı sisteme göre katman seçimi, ses köprülerini önceden engelleme, şartname desteği, uygulama kontrolü.',
      'The right and cheapest insulation is built in during construction. Layers chosen for the structural system, sound bridges prevented up front, specification support, site checks.',
    ),
    hero: {
      title: t('En doğru ve ucuz yalıtım, bina yapılırken yapılır.', 'The right and cheapest insulation is built in during construction.'),
      subtitle: t(
        'Taşıyıcı sisteme göre katman seçimi, ses köprülerini baştan engelleyen detaylar, şartname desteği ve uygulama kontrolü.',
        'Layers chosen for your structural system, details that prevent sound bridges from the start, specification support and site checks.',
      ),
    },
    problems: [
      { id: 'concrete-project', icon: 'square-stack', title: t('Betonarme proje', 'Reinforced concrete project'), summary: t('Darbe sesi, yan yollar ve tesisat sesi.', 'Impact noise, flanking paths and services noise.') },
      { id: 'lgsf-project', icon: 'construction', title: t('Hafif çelik proje', 'Light steel (LGSF) project'), summary: t('Az kütle: düşük frekanslı ses ve darbe sesi.', 'Low mass: low-frequency and impact noise.') },
      { id: 'steel-frame-project', icon: 'building-2', title: t('Çelik karkas proje', 'Steel frame project'), summary: t('Ses ve titreşim çelik elemanlarla uzağa taşınır.', 'Sound and vibration travel far through steel members.') },
      { id: 'consulting', icon: 'ruler', title: t('Mimar ve müteahhit danışmanlığı', 'Advice for architects and contractors'), summary: t('Detay, şartname ve uygulama kontrolü.', 'Details, specifications and site checks.') },
      { id: 'new-flat-owner', icon: 'home', title: t('Yeni daire alan ev sahibi', 'Buying a new flat'), summary: t('Daire bitmeden yalıtımı konuşmak için doğru zaman.', 'The right time to talk insulation is before the flat is finished.') },
    ],
    cause: {
      text: t(
        'Ses köprülerinin çoğu inşaat sırasında oluşur: duvara değen şap, sert bağlanan bir profil, yalıtımsız bir boru geçişi. Bina bittikten sonra bunları düzeltmek söküm gerektirir ve odadan yer kaybettirir. Hangi katmanın doğru olduğu da taşıyıcı sisteme göre değişir.',
        'Most sound bridges are created during construction: screed touching a wall, a rigidly fixed stud, an uninsulated pipe penetration. Fixing them after completion means taking things apart and losing room space. Which layers are right also depends on the structural system.',
      ),
      terms: [term.soundBridge, term.massSpringMass],
      diagram: 'build-stage',
      parts: [
        { label: t('Taşıyıcı sistem', 'Structural system') },
        { label: t('Yüzer şap ve kenar bandı', 'Floating screed and edge strip'), term: term.edgeStrip },
        { label: t('Ses köprüsü riski', 'Sound bridge risk'), term: term.soundBridge },
        { label: t('Ayrık bölme duvar', 'Decoupled partition'), term: term.massSpringMass },
      ],
    },
    approach: t(
      'Taşıyıcı sisteme göre katman seçeriz, ses köprülerini detayda önceden engelleriz, şartname hazırlığına destek verir ve uygulamayı sahada kontrol ederiz.',
      'We choose layers for the structural system, prevent sound bridges in the details, support the specification and check the work on site.',
    ),
    // The matrix below summarises all six types; these texts swap the cause/approach blocks.
    variants: {
      concrete: {
        cause: t(
          'Betonarme kütle fazla olduğu için havadan gelen sesi iyi tutar. Ana sorunlar darbe sesi, yapı üzerinden yayılan ses (yan yollar) ve tesisat sesidir.',
          'Concrete has plenty of mass, so it holds back airborne sound well. The main issues are impact noise, sound travelling through the structure (flanking paths) and services noise.',
        ),
        approach: t(
          'Yüzer şap, darbe yalıtım katmanı, elastik tavan askısı, ses köprülerinin kesilmesi, kenar bantları, tesisat geçişlerinin yalıtımı. Şap duvara temas ederse yüzer sistemin faydası azalır.',
          'Floating screed, an impact layer, resilient ceiling hangers, cutting sound bridges, edge strips, insulated service penetrations. If the screed touches the wall, the floating system loses its benefit.',
        ),
      },
      'light-steel': {
        cause: t('Kütle az olduğu için özellikle düşük frekanslı sesler ve darbe sesi zor tutulur.', 'Low mass makes low-frequency sound and impact noise in particular hard to hold back.'),
        approach: t(
          'Çok katlı kaplama ile kütle artırma, profillerin ayrıştırılması, boşlukta mineral yün, elastik bağlantılar, hafif yüzer döşeme sistemleri. Katman sayısı arttıkça ağırlık taşıyıcıya yük bindirir; bu kontrol gerektiğinde statik hesap yetkinliği olan bir uzmanla birlikte yürütülür.',
          'Adding mass with multi-layer boarding, decoupled studs, mineral wool in the cavity, resilient connections, lightweight floating floors. More layers add load on the structure; that check is carried out where needed with a specialist who does structural calculations.',
        ),
      },
      'steel-frame': {
        cause: t('Ses ve titreşim çelik elemanlar üzerinden uzağa taşınır.', 'Sound and vibration travel far through the steel members.'),
        approach: t(
          'Elastik mesnet ve takoz, yüzer döşeme, elastik askılı tavan, bağlantı noktalarında ayrıştırma. Makine ve ekipman titreşimi için doğal frekans hesabı gerekir.',
          'Resilient bearings and mounts, floating floors, resiliently hung ceilings, decoupled connection points. Machine and equipment vibration requires a natural frequency calculation.',
        ),
      },
      'timber-clt': {
        cause: t('Hafif yapıya benzer: düşük frekanslı darbe sesi kritiktir.', 'Similar to lightweight construction: low-frequency impact noise is critical.'),
        approach: t(
          'Kütle ve elastik ayrışmanın birlikte kullanılması, yüzer döşeme, ayrık tavan. Nem ve hareket payı gibi ahşaba özgü konular detaylarda göz önünde bulundurulur.',
          'Mass and resilient decoupling together, floating floors, decoupled ceilings. Timber-specific issues such as moisture and movement allowance are taken into account in the details.',
        ),
      },
      'masonry-aac': {
        cause: t(
          'Ses geçirgenliği malzemeye ve derz/ek yerlerine bağlıdır. Gazbeton hafif olduğu için tek başına yüksek yalıtım sağlamaz.',
          'Sound transmission depends on the material and its joints. AAC is light, so on its own it does not insulate highly.',
        ),
        approach: t('Ek yerlerinin kapatılması, ek kütle katmanı, ayrık iskeletli kaplama.', 'Sealing joints, an added mass layer, linings on a separate frame.'),
      },
      'prefab-panel': {
        cause: t('Sorun çoğunlukla panel birleşimleri ve makine titreşimidir.', 'The issues are mostly panel joints and machine vibration.'),
        approach: t('Birleşim detayları, makine izolasyonu, ek kütle.', 'Joint details, machine isolation, added mass.'),
      },
    },
    solutions: [
      {
        id: 'system-layers',
        icon: 'layers',
        title: t('Taşıyıcı sisteme göre katman seçimi', 'Layers chosen for the structural system'),
        summary: t('Aynı sorun betonarmede, hafif çelikte ve çelik karkasta farklı katmanla çözülür.', 'The same problem is solved with different layers in concrete, light steel and steel frame.'),
        detail: t(
          'Betonarmede kütleden yararlanılır. Hafif yapılarda kütle az olduğu için çok katlı ve ayrık (kütle-yay-kütle) kurgular gerekir. Katman ağırlığı taşıyıcıya yük bindirdiğinde taşıyıcı kontrolü yapılır.',
          'Concrete makes use of its mass. Lightweight structures have little mass, so they need multi-layer, decoupled (mass-spring-mass) build-ups. When the layers add load, the structure is checked.',
        ),
        terms: [term.massSpringMass, term.lightSteel],
      },
      {
        id: 'prevent-bridges',
        icon: 'activity',
        title: t('Ses köprülerini önceden engelleme', 'Preventing sound bridges up front'),
        summary: t('Kenar bandı, ayrık bağlantılar ve tesisat geçişleri çizim aşamasında çözülür.', 'Edge strips, decoupled connections and service penetrations are solved at drawing stage.'),
        detail: t(
          'Duvara değen şap ya da sert bağlanan bir profil, bina bittikten sonra düzeltilmesi zor ses köprüleridir.',
          'Screed touching a wall or a rigidly fixed stud are sound bridges that are hard to fix once the building is finished.',
        ),
        terms: [term.soundBridge, term.edgeStrip],
      },
      {
        id: 'specification',
        icon: 'ruler',
        title: t('Şartname desteği', 'Specification support'),
        summary: t('Yalıtım detaylarının şartnameye ve uygulama çizimlerine doğru girmesi.', 'Getting the insulation details right in the specification and working drawings.'),
        detail: t(
          'Binaların Gürültüye Karşı Korunması Hakkında Yönetmelik, bina işlevine göre sınır değerler belirler. Güncel yönetmelik metni esas alınır.',
          'The Regulation on the Protection of Buildings Against Noise sets limit values by building use. The current text of the regulation is followed.',
        ),
        terms: [term.regulation],
      },
      {
        id: 'site-check',
        icon: 'construction',
        title: t('Uygulama kontrolü', 'Site checks'),
        summary: t('Kritik detayları sahada, üstü kapanmadan kontrol ederiz.', 'We check critical details on site before they are covered up.'),
        detail: t(
          'Yüzer şap, kenar bandı ve tesisat geçişleri kaplama yapıldıktan sonra görünmez. Kontrol bu yüzden üstü kapanmadan yapılır.',
          'Floating screed, edge strips and service penetrations are invisible once finishes go on. That is why they are checked before they are covered.',
        ),
      },
    ],
    buildingMatrix: true,
    packages: [],
    process: [
      { title: t('Proje incelemesi', 'Project review'), body: t('Mimari ve statik projeyi inceler, kritik detayları çıkarırız.', 'We review the architectural and structural drawings and flag critical details.') },
      { title: step.design, body: t('Taşıyıcı sisteme uygun katmanları ve detayları öneririz.', 'We propose layers and details that suit the structural system.') },
      { title: step.install, body: t('Uygulamayı iş programınıza göre planlarız.', 'We plan the installation around your programme.') },
      { title: step.verify, body: t('Kritik detayları üstü kapanmadan kontrol eder, gerektiğinde ölçeriz.', 'We check critical details before they are covered and measure where needed.') },
    ],
    promise: standardPromise,
    formId: 'projects-v1',
  },
  {
    id: 'engineering',
    slug: 'studyo-sinema',
    order: 3,
    icon: 'audio-waveform',
    label: t('Stüdyo & Sinema', 'Studio & Cinema'),
    teaser: t(
      'Ses dışarı sızmasın, dışarıdan içeri girmesin: oda içinde oda, yüzer döşeme, çift kabuk, kapı ve havalandırma detayları.',
      'Keep sound in and noise out: room-in-room, floating floors, double shells, door and ventilation details.',
    ),
    hero: {
      title: t('Ses dışarı sızmasın, dışarıdan içeri girmesin.', 'Keep your sound in and the outside noise out.'),
      // Brief §5.4 scope note. TODO(client S15): confirm the single-contract partner model.
      subtitle: t(
        'Yalıtım bizim işimiz. Oda içi akustik kalitesi (yankı, ses dengesi) için uzman ortaklarımızla tek sözleşme içinde çözüm sunuyoruz.',
        'Insulation is our job. For in-room acoustics (reverberation, tonal balance) we work with specialist partners under a single contract.',
      ),
    },
    problems: [
      { id: 'home-cinema', icon: 'audio-waveform', title: t('Ev sineması', 'Home cinema'), summary: t('Bas ve yüksek ses komşuya ve diğer odalara gitmesin.', 'Keep bass and volume away from neighbours and other rooms.') },
      { id: 'recording-studio', icon: 'mic', title: t('Müzik ve kayıt stüdyosu', 'Music and recording studio'), summary: t('Dışarıdan ses girmesin, içeriden sızmasın.', 'No noise in, no sound out.') },
      { id: 'rehearsal-room', icon: 'drum', title: t('Prova odası', 'Rehearsal room'), summary: t('Davul ve amfi sesi yapı boyunca yayılıyor.', 'Drums and amps travel through the building.') },
      { id: 'podcast-room', icon: 'radio', title: t('Podcast ve yayın odası', 'Podcast and broadcast room'), summary: t('Kayıtta dış ses ve yankı istenmez.', 'No outside noise or echo in the recording.') },
    ],
    cause: {
      text: t(
        'Müzik, davul ve sinema sesi yüksek ve bas ağırlıklıdır. Bas sesler yapıyı daha kolay titreştirir ve düşük frekansta yalıtım daha azdır. Ses en kolay da kapı, havalandırma ve sert bağlantılardan sızar.',
        'Music, drums and cinema sound are loud and bass-heavy. Bass makes the structure vibrate more easily, and insulation is lower at low frequencies. Sound escapes most easily through doors, ventilation and rigid connections.',
      ),
      terms: [term.lowFrequency, term.weakLinks],
      diagram: 'room-in-room',
      parts: [
        { label: t('Ana yapı', 'Main structure') },
        { label: t('İç kabuk (oda içinde oda)', 'Inner shell (room-in-room)'), term: term.massSpringMass },
        { label: t('Yüzer döşeme', 'Floating floor'), term: term.floatingFloor },
        { label: t('Elastik mesnet', 'Resilient bearing') },
        { label: t('Kapı ve havalandırma', 'Door and ventilation'), term: term.weakLinks },
      ],
    },
    approach: t(
      'Oda içinde oda kurarız: yüzer döşeme, birbirine değmeyen çift kabuk, kapı ve havalandırma detayları. Katmanları yapıya ve hedefe göre seçeriz.',
      'We build a room within the room: a floating floor, a double shell whose layers never touch, door and ventilation details. Layers are chosen for the building and the target.',
    ),
    variants: {
      concrete: {
        cause: t(
          'Betonarme havadan gelen sesi iyi tutar. Ama bas ve davul yapıyı titreştirir; sert yapı bu titreşimi diğer katlara taşır.',
          'Concrete holds back airborne sound well. But bass and drums make the structure vibrate, and the stiff structure carries that vibration to other floors.',
        ),
        approach: t(
          'İç kabuğu ve yüzer döşemeyi ana yapıdan elastik mesnetlerle ayırırız. Kenar bantları ve tesisat geçişleriyle ses köprülerini keseriz.',
          'We separate the inner shell and floating floor from the main structure on resilient bearings. Edge strips and insulated service penetrations cut the sound bridges.',
        ),
      },
      'light-steel': {
        cause: t('Hafif çelikte kütle az olduğu için bas ve darbe sesi kolay geçer. Bu zorluk hafif yapılarda daha belirgindir.', 'Light steel has little mass, so bass and impact noise pass easily. The difficulty is more pronounced in lightweight buildings.'),
        approach: t(
          'Çok katlı kaplama ve ayrık iskeletle kütle ve ayrışmayı birlikte kurarız. Eklenen ağırlık için taşıyıcı sistem kontrolü gerekir.',
          'We build mass and decoupling together with multi-layer boarding and a separate frame. The added weight needs a check of the structure.',
        ),
      },
      'timber-clt': {
        cause: t('Ahşap ve CLT hafif yapıya benzer: düşük frekanslı ses ve darbe kritiktir.', 'Timber and CLT behave like lightweight construction: low-frequency sound and impact are critical.'),
        approach: t('Kütle ve elastik ayrışmayı birlikte kullanırız: yüzer döşeme ve ayrık tavan.', 'We combine mass and resilient decoupling: a floating floor and a decoupled ceiling.'),
      },
      'masonry-aac': {
        cause: t('Duvardan geçen ses malzemeye ve ek yerlerine bağlıdır. Gazbeton tek başına yüksek yalıtım sağlamaz.', 'Sound through the wall depends on the material and its joints. AAC alone does not insulate highly.'),
        approach: t('Ek yerlerini kapatır, iç kabuğu ayrık iskeletle kurarız.', 'We seal the joints and build the inner shell on a separate frame.'),
      },
    },
    solutions: [
      {
        id: 'room-in-room',
        icon: 'box',
        title: t('Oda içinde oda', 'Room-in-room'),
        summary: t('Ana yapıdan ayrık, elastik mesnetli iç kabuk.', 'An inner shell decoupled from the main structure on resilient bearings.'),
        detail: t(
          'Duvarı, tavanı ve döşemesi ana yapıya sert bağlanmayan ikinci bir oda. Ne kadar yer kaplayacağı keşifte belirlenir.',
          'A second room whose walls, ceiling and floor are not rigidly connected to the main structure. How much space it takes is decided during the survey.',
        ),
        terms: [term.massSpringMass, term.lowFrequency],
      },
      {
        id: 'floating-floor',
        icon: 'layers',
        title: t('Yüzer döşeme', 'Floating floor'),
        summary: t('Zemini yapıdan elastik katmanla ayıran döşeme.', 'A floor separated from the structure by a resilient layer.'),
        detail: t(
          'Üst katman taşıyıcıdan ve duvarlardan mekanik olarak ayrılır. Kenarlarda duvarlarla temas olmaması (kenar bandı) çok önemlidir.',
          'The top layer is mechanically separated from the structure and the walls. No contact with the walls at the edges (edge strip) is essential.',
        ),
        terms: [term.floatingFloor, term.edgeStrip],
      },
      {
        id: 'double-shell',
        icon: 'square-stack',
        title: t('Çift kabuk', 'Double shell'),
        summary: t('Duvar ve tavanda birbirine değmeyen iki ayrı katman.', 'Two separate layers on walls and ceiling that never touch.'),
        detail: t(
          'İki katman sert bir bağlantıyla birleşirse ses oradan geçer ve avantaj kaybolur.',
          'If the two layers are joined by a rigid connection, sound passes through it and the advantage is lost.',
        ),
        terms: [term.massSpringMass, term.soundBridge],
      },
      {
        id: 'doors-ventilation',
        icon: 'wind',
        title: t('Kapı ve havalandırma detayları', 'Door and ventilation details'),
        summary: t('Ses en kolay sızıntıdan geçer: kapı, menfez ve kanal detayları.', 'Sound escapes through leaks first: door, vent and duct details.'),
        detail: t(
          'Kapı altındaki boşluk ya da bir menfez gibi küçük açıklıklar bile yalıtımı belirgin biçimde düşürür. Sızdırmazlık, yalıtım kadar önemlidir.',
          'Even small openings such as the gap under a door or a vent noticeably reduce insulation. Airtightness matters as much as insulation.',
        ),
        terms: [term.weakLinks],
      },
    ],
    // Brief §5.4. TODO(client S15): confirm the single-contract partner model.
    note: t(
      'Yalıtım bizim işimiz. Oda içi akustik kalitesi (yankı, ses dengesi) için uzman ortaklarımızla tek sözleşme içinde çözüm sunuyoruz.',
      'Insulation is our job. For in-room acoustic quality (reverberation, tonal balance) we offer a solution with specialist partners under a single contract.',
    ),
    packages: [],
    process: [
      { title: step.survey, body: t('Odayı, yapıyı ve sesin yolunu yerinde inceler, ölçeriz.', 'We inspect and measure the room, the structure and the sound path on site.') },
      { title: step.design, body: t('Yapıya ve hedefe uygun katmanları seçeriz.', 'We choose layers for the structure and the target.') },
      { title: step.install, body: t('Kapı ve havalandırma detayları dahil uygularız.', 'We install everything, door and ventilation details included.') },
      { title: step.verify, body: t('Uygulama sonrası kontrol eder, gerektiğinde ölçeriz.', 'We check after installation and measure where needed.') },
    ],
    promise: standardPromise,
    formId: 'engineering-v1',
  },
  {
    id: 'commercial',
    slug: 'ticari-mekanlar',
    order: 4,
    icon: 'store',
    label: t('Ticari & Büyük Mekânlar', 'Commercial & Large Venues'),
    teaser: t(
      'Mekânınızın hem komşuya hem kulağa iyi gelmesi: yalıtım bizim işimiz, mekân akustiği uzman ortaklarımızla. Tek sözleşme, tek muhatap.',
      'A venue that suits both the neighbours and the ear: insulation is our job, room acoustics with specialist partners. One contract, one contact.',
    ),
    hero: {
      title: t('Mekânınız hem komşuya hem kulağa iyi gelsin.', 'Make your venue easy on the neighbours and on the ear.'),
      // Brief §2. TODO(client S15): confirm the single-contract partner model.
      subtitle: t(
        'Yalıtımı kendimiz yapıyoruz. Mekân akustiği tasarımını uzman ortaklarımızla, tek sözleşme ve tek muhatapla yürütüyoruz.',
        'We do the insulation ourselves. Room acoustic design is delivered with specialist partners, under one contract and one point of contact.',
      ),
    },
    problems: [
      { id: 'restaurant-bar', icon: 'utensils', title: t('Restoran, kafe, bar', 'Restaurant, café, bar'), summary: t('Müzik ve kalabalık sesi komşuya gidiyor, içeride konuşma zorlaşıyor.', 'Music and crowd noise reach the neighbours, and conversation gets hard inside.') },
      { id: 'office-meeting', icon: 'briefcase', title: t('Ofis ve toplantı odası', 'Office and meeting room'), summary: t('Konuşmalar yan odadan duyuluyor, gizlilik kalmıyor.', 'Conversations are heard next door, so privacy is lost.') },
      { id: 'hall', icon: 'theater', title: t('Konferans, kültür merkezi, salon', 'Conference, cultural centre, hall'), summary: t('Büyük hacimde hem yalıtım hem anlaşılırlık önemli.', 'Large rooms need both insulation and speech clarity.') },
      { id: 'hotel-hospital', icon: 'bed', title: t('Otel ve hastane', 'Hotel and hospital'), summary: t('Odalar arası ses ve tesisat sesi dinlenmeyi bozuyor.', 'Room-to-room and services noise disturbs rest.') },
    ],
    cause: {
      text: t(
        'Müzik ve kalabalık sesi havadan, ekipman titreşimi yapı üzerinden komşuya geçer. İçeride ise sert yüzeyler yankı yapar ve konuşmayı zorlaştırır. Bu ikincisi yalıtım değil, mekân akustiği konusudur.',
        'Music and crowd noise reach the neighbours through the air, equipment vibration through the structure. Inside, hard surfaces cause reverberation and make conversation difficult. That second issue is room acoustics, not insulation.',
      ),
      terms: [term.insulationVsAbsorption, term.airborneImpact],
      diagram: 'venue',
      parts: [
        { label: t('Müzik ve kalabalık sesi komşuya', 'Music and crowd noise to the neighbours'), term: term.airborneImpact },
        { label: t('Duvar ve tavan yalıtımı', 'Wall and ceiling insulation'), term: term.massSpringMass },
        { label: t('Ekipman takozu', 'Equipment mounts'), term: term.mount },
        { label: t('İçeride yankı: mekân akustiği', 'Reverberation inside: room acoustics'), term: term.insulationVsAbsorption },
      ],
    },
    approach: t(
      'Yalıtımı (duvar, döşeme, tavan katmanları ve ekipman izolasyonu) kendimiz yaparız. Mekân akustiğini uzman ortaklarımızla, tek sözleşme ve tek muhatapla yürütürüz.',
      'We do the insulation ourselves (wall, floor and ceiling layers and equipment isolation). Room acoustics is delivered with specialist partners, under one contract and one point of contact.',
    ),
    variants: {
      concrete: {
        cause: t(
          'Betonarme havadan gelen sesi iyi tutar. Ama darbe sesi, ekipman titreşimi ve tesisat sesi sert yapı üzerinden (yan yollar) yayılır.',
          'Concrete holds back airborne sound well. But impact noise, equipment vibration and services noise spread through the stiff structure (flanking paths).',
        ),
        approach: t(
          'Yüzer döşeme, elastik askılı tavan, ekipmanda takoz ve tesisat geçişlerinin yalıtımıyla yan yolları keseriz.',
          'We cut the flanking paths with floating floors, resiliently hung ceilings, equipment mounts and insulated service penetrations.',
        ),
      },
      'steel-frame': {
        cause: t('Otel, ofis gibi çelik karkas yapılarda ses ve titreşim çelik elemanlar üzerinden uzağa taşınır.', 'In steel-frame buildings such as hotels and offices, sound and vibration travel far through the steel members.'),
        approach: t(
          'Elastik mesnet ve takoz, yüzer döşeme, elastik askılı tavan, bağlantı noktalarında ayrıştırma. Ekipman titreşimi için doğal frekans hesabı gerekir.',
          'Resilient bearings and mounts, floating floors, resiliently hung ceilings, decoupled connections. Equipment vibration requires a natural frequency calculation.',
        ),
      },
      'light-steel': {
        cause: t('Hafif çelikte kütle az olduğu için müzikteki bas ve darbe sesi kolay geçer.', 'Light steel has little mass, so bass in music and impact noise pass easily.'),
        approach: t(
          'Çok katlı kaplama, ayrıştırılmış profiller, boşlukta mineral yün ve hafif yüzer döşeme. Eklenen ağırlık için taşıyıcı sistem kontrolü gerekir.',
          'Multi-layer boarding, decoupled studs, mineral wool in the cavity and lightweight floating floors. The added weight needs a check of the structure.',
        ),
      },
    },
    solutions: [
      {
        id: 'walls-ceilings',
        icon: 'brick-wall',
        title: t('Duvar ve tavanda ayrık katman', 'Decoupled wall and ceiling layers'),
        summary: t('Müzik ve konuşmanın komşuya geçişine karşı: çekirdek işimiz.', 'Against music and speech reaching the neighbours: our core work.'),
        detail: t(
          'Havadan gelen sesi kütle, sızdırmazlık ve ayrık katmanlar azaltır. Kapı ve havalandırma detayları da bu işin parçasıdır.',
          'Airborne sound is reduced by mass, airtightness and decoupled layers. Door and ventilation details are part of the job.',
        ),
        terms: [term.massSpringMass, term.weakLinks],
      },
      {
        id: 'floors',
        icon: 'layers',
        title: t('Yüzer döşeme', 'Floating floor'),
        summary: t('Adım, sandalye ve darbe sesinin alt kata geçmesine karşı.', 'Against footsteps, chairs and impacts reaching the floor below.'),
        terms: [term.floatingFloor],
      },
      {
        id: 'machinery',
        icon: 'fan',
        title: t('Ekipman titreşimi', 'Equipment vibration'),
        summary: t('Klima, havalandırma ve mutfak ekipmanının titreşim izolasyonu.', 'Vibration isolation for HVAC, ventilation and kitchen equipment.'),
        detail: t('Takoz seçimi ekipmanın ağırlığına ve devrine göre hesaplanır.', 'Mounts are selected by calculation from the equipment’s weight and speed.'),
        terms: [term.mount],
      },
      {
        id: 'room-acoustics',
        icon: 'audio-waveform',
        title: t('Mekân akustiği', 'Room acoustics'),
        summary: t('Yankı ve anlaşılırlık için uzman ortaklarımızla, tek sözleşme içinde.', 'Reverberation and clarity with specialist partners, within one contract.'),
        detail: t(
          'Yankı, yalıtımla değil emici yüzeylerle azaltılır. Bu tasarımı uzman ortaklarımızla, tek sözleşme ve tek muhatapla yürütürüz.',
          'Reverberation is reduced with absorbent surfaces, not with insulation. This design is delivered with specialist partners, under one contract and one point of contact.',
        ),
        terms: [term.insulationVsAbsorption],
      },
    ],
    packages: [],
    process: [
      { title: step.survey, body: t('Mekânı, komşu sınırlarını ve ses kaynaklarını inceler, ölçeriz.', 'We inspect and measure the venue, its neighbours and the noise sources.') },
      { title: step.design, body: t('Yalıtımı ve gerekiyorsa mekân akustiğini tek planda kurgularız.', 'Insulation and, if needed, room acoustics in one plan.') },
      { title: step.install, body: t('İşletmenizin çalışma düzenine göre planlarız.', 'Scheduled around your business hours.') },
      { title: step.verify, body: t('Uygulama sonrası kontrol eder, gerektiğinde ölçeriz.', 'We check after installation and measure where needed.') },
    ],
    promise: standardPromise,
    formId: 'commercial-v1',
  },
];

export const doors: DoorInput[] = doorList.map((door) => ({ ...door, faqs: doorFaqs[door.id] }));
