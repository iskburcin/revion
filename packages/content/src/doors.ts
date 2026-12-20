import type { DoorInput, LocalizedString } from '@zarf/schemas';
import { doorTerms as term } from './door-terms';
import { doorFaqs } from './faqs';
import { t } from './helpers';

/**
 * The three service doors (ZARF Akustik brand doc §5.2, ADR-0021) on the 7-block page
 * (ADR-0017; the per-door redesign is Z4). Copy follows the brand rules (§3): no
 * figures, thickness, dB values, guarantees or experience claims. Content of the retired
 * doors was merged: Ev & Konut + İnşaat & Projeler → `building`, Stüdyo & Sinema +
 * Ticari → `commercial` (old URLs redirect, see `legacyDoorSlugs`).
 * Door × building-type `variants` are drafts waiting for technical review: TODO(abi).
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
    id: 'mechanical',
    slug: 'mekanik-endustriyel',
    order: 0,
    icon: 'cog',
    label: t('Mekanik ve Endüstriyel Akustik', 'Mechanical and Industrial Acoustics'),
    teaser: t(
      'Pompa, jeneratör, chiller ve üretim ekipmanının ses ve titreşimini kaynağında ve iletim yolunda ele alan izolasyon sistemleri.',
      'Isolation systems that deal with the noise and vibration of pumps, generators, chillers and production equipment at the source and along the transmission path.',
    ),
    scope: [
      t('Hidrofor ve pompa odaları', 'Booster pump and pump rooms'),
      t('Jeneratör, kompresör ve chiller', 'Generators, compressors and chillers'),
      t('Ekipman titreşim izolasyonu', 'Equipment vibration isolation'),
      t('Atalet kaidesi ve yaylı izolatörler', 'Inertia bases and spring isolators'),
      t('Boru ve tesisat titreşimi, endüstriyel boru ceketleme', 'Pipe and services vibration, industrial pipe lagging'),
      t('Akustik kabin ve susturucular', 'Acoustic enclosures and silencers'),
      t('Havalandırma gürültüsü', 'Ventilation noise'),
    ],
    hero: {
      title: t('Makine sesi ve titreşimi binaya nasıl geçiyor?', 'How do machine noise and vibration get into the building?'),
      subtitle: t(
        'Hidrofor, jeneratör, chiller ve üretim makinelerinin titreşimini kaynağında ayırıyoruz. Takoz seçimi makinenin ağırlığına ve devrine göre hesaplanır, tahminle yapılmaz.',
        'We isolate the vibration of booster pumps, generators, chillers and production machines at the source. Mounts are selected by calculation from machine weight and speed, never by guesswork.',
      ),
    },
    problems: [
      { id: 'booster-pump', icon: 'droplets', title: t('Hidrofor ve pompa odası', 'Booster pump and pump room'), summary: t('Pompa devreye girip çıkarken yapıya geçen tık ve uğultu.', 'Knocks and hum passed into the structure when the pump cycles.') },
      { id: 'generator', icon: 'zap', title: t('Jeneratör ve kompresör', 'Generator and compressor'), summary: t('Gövde, egzoz ve havalandırmadan gelen ses ve titreşim.', 'Noise and vibration from the casing, exhaust and ventilation.') },
      { id: 'chiller', icon: 'fan', title: t('Chiller ve klima santrali', 'Chiller and air handling unit'), summary: t('Çatı ve teras ekipmanlarının sürekli uğultusu ve titreşimi.', 'Constant hum and vibration from roof and terrace plant.') },
      { id: 'production-machine', icon: 'factory', title: t('Üretim makinesi', 'Production machine'), summary: t('Pres, fan ve pompaların yapıya aktardığı titreşim.', 'Vibration passed into the building by presses, fans and pumps.') },
      { id: 'pipe-noise', icon: 'cylinder', title: t('Boru ve tesisat sesi', 'Pipe and services noise'), summary: t('Endüstriyel hatlarda borudan yayılan ses ve askılardan yapıya geçen titreşim.', 'Noise radiated by industrial pipework and vibration passed into the structure through hangers.') },
      { id: 'ventilation', icon: 'wind', title: t('Havalandırma gürültüsü', 'Ventilation noise'), summary: t('Fan, kanal ve menfezlerden gelen sürekli uğultu.', 'Constant hum from fans, ducts and grilles.') },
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
      'Kaynağı yapıdan ayırırız: elastomerik ya da yaylı takoz, atalet kaidesi, esnek bağlantılar, boru ve kanal askıları. Gerektiğinde kaynağı akustik kabinle çevreler, boruları ceketler, havalandırmaya susturucu ekleriz. Takoz seçimini makinenin ağırlığına ve devrine göre hesaplarız.',
      'We separate the source from the structure: elastomeric or spring mounts, an inertia base, flexible connections, pipe and duct hangers. Where needed we enclose the source, lag the pipes and add silencers to the ventilation. Mounts are selected by calculation from the machine’s weight and speed.',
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
      {
        id: 'pipe-lagging',
        icon: 'cylinder',
        title: t('Endüstriyel boru ceketleme', 'Industrial pipe lagging'),
        summary: t('Borudan yayılan sesi, boruyu saran yutucu ve kütleli katmanlarla azaltır.', 'Reduces the noise radiated by a pipe with absorbent and heavy layers wrapped around it.'),
        detail: t(
          'Ceket katmanları boru çapına, sıcaklığa ve ortam koşullarına göre seçilir. Askı ve geçişler ayrıca ele alınmazsa titreşim yapıya bu yollardan geçmeye devam eder.',
          'The lagging layers are chosen for the pipe diameter, temperature and conditions. Unless hangers and penetrations are treated too, vibration keeps reaching the structure through them.',
        ),
        terms: [term.structureBorne],
      },
      {
        id: 'enclosures',
        icon: 'box',
        title: t('Akustik kabin ve susturucu', 'Acoustic enclosure and silencer'),
        summary: t('Kaynağı çevreleyen kabin; havalandırma ve egzozda susturucu.', 'An enclosure around the source; silencers on ventilation and exhaust.'),
        detail: t(
          'Kabin, ekipmanın soğuması ve bakımı için havalandırma ve erişim payıyla tasarlanır. Havalandırma açıklıkları susturucusuz bırakılırsa ses oradan çıkar.',
          'The enclosure is designed with ventilation and access for cooling and maintenance. If its ventilation openings have no silencers, the noise escapes through them.',
        ),
        terms: [term.weakLinks],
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
    id: 'building',
    slug: 'yapi-akustigi',
    order: 1,
    icon: 'building-2',
    label: t('Yapı Akustiği ve Ses Yalıtımı', 'Building Acoustics and Sound Insulation'),
    teaser: t(
      'Komşudan, üst kattan ya da dışarıdan gelen ses: duvar, tavan ve döşeme sistemleri, ses köprülerinin tespiti; inşaat aşamasında doğru detay.',
      'Noise from neighbours, upstairs or outside: wall, ceiling and floor systems, finding sound bridges; the right details during construction.',
    ),
    scope: [
      t('Hava doğuşlu ses yalıtımı', 'Airborne sound insulation'),
      t('Duvar ve tavan sistemleri', 'Wall and ceiling systems'),
      t('Darbe sesi ve yüzer döşeme', 'Impact sound and floating floors'),
      t('Hafif ve ağır çelik yapı detayları', 'Light and heavy steel construction details'),
      t('Ses köprüleri', 'Sound bridges'),
      t('Yapısal titreşim yolları', 'Structure-borne vibration paths'),
    ],
    hero: {
      title: t('Komşudan, üst kattan ya da dışarıdan gelen ses mi?', 'Noise from the neighbours, upstairs or outside?'),
      subtitle: t(
        'Sesin nereden ve nasıl geldiğini birlikte bulalım. Mevcut binada ya da inşaat aşamasında, yapınıza uygun katmanlarla çözelim.',
        'Let’s find out together where the noise comes from and how. Then we solve it with layers that suit your building, in an existing building or during construction.',
      ),
    },
    problems: [
      { id: 'footsteps', icon: 'footprints', title: t('Üst kat ayak sesi', 'Footsteps from upstairs'), summary: t('Topuk sesi, sandalye çekme, düşen eşya.', 'Heels, dragging chairs, dropped objects.') },
      { id: 'neighbour-wall', icon: 'brick-wall', title: t('Komşu duvarından konuşma, müzik, TV', 'Voices, music or TV through the party wall'), summary: t('Komşunun sesi duvardan geçiyor.', 'The neighbour’s sound comes through the wall.') },
      { id: 'under-floor', icon: 'square-stack', title: t('Zemin ve parke altı', 'Under the floor and parquet'), summary: t('Sizin adımlarınız alt kata gidiyor ya da zemin ses yapıyor.', 'Your footsteps reach downstairs, or the floor itself is noisy.') },
      { id: 'lift-plumbing', icon: 'droplets', title: t('Asansör ve tesisat sesi', 'Lift and plumbing noise'), summary: t('Asansör, gider borusu ve su tesisatından gelen ses.', 'Noise from the lift, drain pipes and water lines.') },
      { id: 'steel-structure', icon: 'construction', title: t('Hafif ve ağır çelik yapı', 'Light and heavy steel buildings'), summary: t('Az kütle: düşük frekanslı ses ve darbe sesi kolay geçer.', 'Low mass: low-frequency and impact noise pass easily.') },
      { id: 'new-build', icon: 'ruler', title: t('İnşaatı süren proje', 'Building under construction'), summary: t('Detay, teknik şartname ve uygulama kontrolü için doğru zaman.', 'The right time for details, specifications and site checks.') },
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
      'Önce sesin türünü ve yolunu buluruz. Darbe sesine tavan ve döşeme katman kurgusu (yüzer şap, elastik askılı tavan), komşu duvarına kütle ve ayrık katman uygularız. Katmanları taşıyıcı sisteme göre seçer, ses köprülerini keşifte ya da inşaat aşamasında detayda önleriz.',
      'First we find the type and path of the noise. For impact noise we use ceiling and floor build-ups (floating screed, resiliently hung ceiling); for the party wall, mass and a decoupled layer. We choose layers for the structural system and prevent sound bridges during the survey or, in a new building, in the details.',
    ),
    // The matrix below summarises all six types; these texts swap the cause/approach blocks.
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
      'steel-frame': {
        cause: t('Ses ve titreşim çelik elemanlar üzerinden uzağa taşınır.', 'Sound and vibration travel far through the steel members.'),
        approach: t(
          'Elastik mesnet ve takoz, yüzer döşeme, elastik askılı tavan, bağlantı noktalarında ayrıştırma. Makine ve ekipman titreşimi için doğal frekans hesabı gerekir.',
          'Resilient bearings and mounts, floating floors, resiliently hung ceilings, decoupled connection points. Machine and equipment vibration requires a natural frequency calculation.',
        ),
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
        id: 'specification',
        icon: 'ruler',
        title: t('Teknik şartname ve mahal listesi', 'Technical specification and room schedule'),
        summary: t('Yalıtım detaylarının şartnameye ve uygulama çizimlerine doğru girmesi.', 'Getting the insulation details right in the specification and working drawings.'),
        detail: t(
          'Binaların Gürültüye Karşı Korunması Hakkında Yönetmelik, bina işlevine göre sınır değerler belirler. Güncel yönetmelik metni esas alınır.',
          'The Regulation on the Protection of Buildings Against Noise sets limit values by building use. The current text of the regulation is followed.',
        ),
        terms: [term.regulation],
      },
    ],
    buildingMatrix: true,
    // Hidden until the client decides (S23); kept so the decision is a one-line change.
    showPackages: false,
    packages: [],
    process: [
      { title: step.survey, body: t('Binayı ya da projeyi inceler, sesin türünü ve yolunu yerinde ölçeriz.', 'We review the building or the drawings and measure the type and path of the noise on site.') },
      { title: step.design, body: t('Taşıyıcı sisteme ve oda ölçülerine uygun katmanları, gereken en az kalınlıkla seçeriz.', 'We choose layers for the structural system and room size, with the least thickness needed.') },
      { title: step.install, body: t('Eşyalarınızı ya da iş programınızı gözeterek, planlanan günlerde temiz çalışırız.', 'We work cleanly on the planned days, around your belongings or your programme.') },
      { title: step.verify, body: t('Kritik detayları üstü kapanmadan kontrol eder, iş sonunda gerektiğinde ölçeriz.', 'We check critical details before they are covered and measure at the end where needed.') },
    ],
    promise: standardPromise,
    formId: 'building-v1',
  },
  {
    id: 'commercial',
    slug: 'ticari-ozel-mekan',
    order: 2,
    icon: 'store',
    label: t('Ticari ve Özel Mekân Akustiği', 'Commercial and Special-Space Acoustics'),
    teaser: t(
      'Restoran, ofis, spor salonu, stüdyo ve ev sineması: komşuya geçen sesin kontrolü ve mekân içi yankı, tek planda.',
      'Restaurants, offices, gyms, studios and home cinemas: controlling the sound that reaches the neighbours, and the reverberation inside, in one plan.',
    ),
    scope: [
      t('Restoran, kafe ve ticari mekânlar', 'Restaurants, cafés and commercial spaces'),
      t('Ofis ve toplantı odaları', 'Offices and meeting rooms'),
      t('Spor salonları', 'Gyms'),
      t('Müzik stüdyoları', 'Music studios'),
      t('Ev sineması', 'Home cinema'),
      t('Yankı (çınlama) kontrolü', 'Reverberation control'),
      t('Oda akustiği ve oda içinde oda (box-in-box)', 'Room acoustics and room-in-room (box-in-box)'),
    ],
    hero: {
      title: t('Mekânınız hem komşuya hem kulağa iyi gelsin.', 'Make your space easy on the neighbours and on the ear.'),
      subtitle: t(
        'Sesin dışarı sızmasını ve dışarıdan içeri girmesini kontrol eden yalıtım ile mekân içi akustiği birlikte kurguluyoruz.',
        'We plan the insulation that keeps sound in and noise out together with the acoustics inside the space.',
      ),
    },
    problems: [
      { id: 'restaurant-bar', icon: 'utensils', title: t('Restoran, kafe, bar', 'Restaurant, café, bar'), summary: t('Müzik ve kalabalık sesi komşuya gidiyor, içeride konuşma zorlaşıyor.', 'Music and crowd noise reach the neighbours, and conversation gets hard inside.') },
      { id: 'office-meeting', icon: 'briefcase', title: t('Ofis ve toplantı odası', 'Office and meeting room'), summary: t('Konuşmalar yan odadan duyuluyor, gizlilik kalmıyor.', 'Conversations are heard next door, so privacy is lost.') },
      { id: 'gym', icon: 'dumbbell', title: t('Spor salonu', 'Gym'), summary: t('Düşen ağırlıklar ve müzik alt kata ve komşuya geçiyor.', 'Dropped weights and music reach the floor below and the neighbours.') },
      { id: 'recording-studio', icon: 'mic', title: t('Müzik ve kayıt stüdyosu', 'Music and recording studio'), summary: t('Dışarıdan ses girmesin, içeriden sızmasın.', 'No noise in, no sound out.') },
      { id: 'home-cinema', icon: 'audio-waveform', title: t('Ev sineması', 'Home cinema'), summary: t('Bas ve yüksek ses komşuya ve diğer odalara gitmesin.', 'Keep bass and volume away from neighbours and other rooms.') },
      { id: 'hall', icon: 'theater', title: t('Salon ve çok amaçlı mekân', 'Hall and multi-purpose space'), summary: t('Büyük hacimde hem yalıtım hem anlaşılırlık önemli.', 'Large rooms need both insulation and speech clarity.') },
    ],
    cause: {
      text: t(
        'Müzik, davul, spor ekipmanı ve sinema sesi yüksek ve bas ağırlıklıdır. Bas sesler yapıyı daha kolay titreştirir ve düşük frekansta yalıtım daha azdır. Ses en kolay da kapı, havalandırma ve sert bağlantılardan sızar.',
        'Music, drums, gym equipment and cinema sound are loud and bass-heavy. Bass makes the structure vibrate more easily, and insulation is lower at low frequencies. Sound escapes most easily through doors, ventilation and rigid connections.',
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
      'Yalıtımı (duvar, döşeme, tavan katmanları, oda içinde oda, ekipman izolasyonu) ve mekân içi yankı kontrolünü tek planda ele alırız. Katmanları yapıya ve mekânın kullanımına göre seçeriz.',
      'We handle insulation (wall, floor and ceiling layers, room-in-room, equipment isolation) and reverberation control inside the space in one plan. Layers are chosen for the building and how the space is used.',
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
        summary: t('Yankı kontrolü ve konuşma anlaşılırlığı için emici ve dağıtıcı yüzeyler.', 'Absorbent and diffusing surfaces for reverberation control and speech clarity.'),
        detail: t(
          'Yankı, yalıtımla değil emici yüzeylerle azaltılır. Akustik sünger gibi malzemeler oda içi yansımayı kontrol eder; komşuya karşı ses yalıtımı yerine geçmez.',
          'Reverberation is reduced with absorbent surfaces, not with insulation. Materials such as acoustic foam control in-room reflections; they do not replace sound insulation against a neighbour.',
        ),
        terms: [term.insulationVsAbsorption],
      },
    ],
    // TODO(abi S15): confirm which in-room acoustic designs are done with partners.
    note: t(
      'Oda içi akustik tasarımında (yankı, ses dengesi) gerektiğinde uzman çözüm ortaklarımızla birlikte çalışırız.',
      'For in-room acoustic design (reverberation, tonal balance) we work with specialist partners where needed.',
    ),
    packages: [],
    process: [
      { title: step.survey, body: t('Mekânı, komşu sınırlarını ve ses kaynaklarını inceler, ölçeriz.', 'We inspect and measure the space, its neighbours and the noise sources.') },
      { title: step.design, body: t('Yalıtımı ve mekân akustiğini tek planda kurgularız.', 'Insulation and room acoustics in one plan.') },
      { title: step.install, body: t('Kapı ve havalandırma detayları dahil, işletmenizin çalışma düzenine göre uygularız.', 'We install everything, door and ventilation details included, around your opening hours.') },
      { title: step.verify, body: t('Uygulama sonrası kontrol eder, gerektiğinde ölçeriz.', 'We check after installation and measure where needed.') },
    ],
    promise: standardPromise,
    formId: 'commercial-v1',
  },
];

export const doors: DoorInput[] = doorList.map((door) => ({ ...door, faqs: doorFaqs[door.id] }));

/**
 * Retired door URLs (five-door lobby, ADR-0013) → current door slug. The web build
 * renders a redirect page for each (meta refresh + canonical + noindex), also for
 * `<old>/kesif/` (ADR-0021).
 */
export const legacyDoorSlugs: Readonly<Record<string, string>> = {
  'ev-konut': 'yapi-akustigi',
  'insaat-projeler': 'yapi-akustigi',
  'studyo-sinema': 'ticari-ozel-mekan',
  'ticari-mekanlar': 'ticari-ozel-mekan',
};
