import type { DoorInput } from '@revion/schemas';
import { doorFaqs } from './faqs';
import { t } from './helpers';

/**
 * The three lobby doors. Each audience only sees its own language and offers.
 * Phase 2: "Doors" collection in the CMS. Claims marked TODO(client) need a source.
 */
const doorList: DoorInput[] = [
  {
    id: 'homeowners',
    slug: 'ev-sahipleri',
    order: 0,
    icon: 'home',
    label: t('Ev & Konut Yalıtımı', 'Home & Residential Insulation'),
    teaser: t(
      'Komşu duvar, üst kat/tavan darbe ve konuşma sesi ile zemin/parke altı çözümleri; yaşam alanlarında sessizlik ve mahremiyet odaklı katman kurgusu.',
      'Party walls, impact and voice noise from upstairs, and under-floor/parquet solutions: layered build-ups focused on quiet and privacy at home.',
    ),
    hero: {
      title: t(
        'Yan komşunun sesi, üst katın topuk sesi kaderiniz değil.',
        "Your neighbour's TV and the footsteps upstairs don't have to be your fate.",
      ),
      subtitle: t(
        'Odanızı tanıyalım, sesin nereden geldiğini birlikte bulalım ve evinizi kirletmeden, birkaç günde çözelim.',
        "We get to know your room, find where the noise comes from together, and fix it in a few days — without turning your home into a building site.",
      ),
    },
    problems: [
      { id: 'neighbour-wall', icon: 'brick-wall', title: t('Yan duvardan gelen sesler', 'Noise through the party wall'), summary: t('Konuşma, televizyon, müzik sesi duvardan geçiyor.', 'Voices, TV or music coming through the wall.') },
      { id: 'footsteps', icon: 'footprints', title: t('Üst kattan ayak ve eşya sesi', 'Footsteps and furniture from upstairs'), summary: t('Topuk sesi, sandalye çekme, top sektirme.', 'Heels, dragging chairs, bouncing balls.') },
      { id: 'plumbing', icon: 'droplets', title: t('Tesisat ve gider sesleri', 'Plumbing and drain noise'), summary: t('Su akışı, gider borusu ve kalorifer tıkırtıları.', 'Running water, drain pipes, ticking radiators.') },
      { id: 'machinery', icon: 'cog', title: t('Asansör ve hidrofor uğultusu', 'Lift and pump hum'), summary: t('Bina makinelerinden gelen uğultu ve titreşim.', 'Hum and vibration from building machinery.') },
    ],
    solutions: [
      { id: 'wall-lining', icon: 'layers', title: t('Duvar kaplama sistemleri', 'Wall lining systems'), summary: t('Mevcut duvarın önüne, odadan çok az alan kaybettiren yalıtımlı katman.', 'An insulated layer in front of the existing wall that costs very little floor space.') },
      { id: 'ceiling', icon: 'panel-top', title: t('Asma tavan çözümleri', 'Suspended ceilings'), summary: t('Üst kat seslerine karşı titreşim askılı tavan.', 'Ceilings on vibration hangers against noise from above.') },
      { id: 'floor', icon: 'square-stack', title: t('Zemin çözümleri', 'Floor solutions'), summary: t('Alt kata ses vermeyen, darbe sesini kesen zemin katmanı.', 'A floor layer that stops impact noise reaching downstairs.') },
    ],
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
      { title: t('Anlatın', 'Tell us'), body: t('Birkaç basit soruyla sorununuzu tarif edin, isterseniz ses kaydı ekleyin.', 'Describe the problem with a few simple questions; add a recording if you like.') },
      { title: t('Keşif', 'Survey'), body: t('Evinize gelip sesin kaynağını ve duvar yapısını yerinde inceliyoruz.', 'We visit, find the source and check the wall structure on site.') },
      { title: t('Uygulama', 'Installation'), body: t('Eşyalarınızı koruyarak, planlanan günde temiz bir şekilde uyguluyoruz.', 'We protect your belongings and work cleanly on the agreed day.') },
      { title: t('Huzur', 'Peace'), body: t('İş sonunda birlikte kontrol ediyor, farkı beraber dinliyoruz.', 'We check the result together and listen to the difference.') },
    ],
    formId: 'homeowners-v1',
  },
  {
    id: 'mechanical',
    slug: 'mekanik-tesisat',
    order: 1,
    icon: 'cog',
    label: t('Mekanik & Tesisat Daireleri', 'Mechanical & Plant Rooms'),
    teaser: t(
      'Hidrofor, su deposu, jeneratör, chiller ve mekanik tesisat kaynaklı ses ile yapısal titreşimlerin kontrol altına alınması.',
      'Bringing noise and structural vibration from booster pumps, water tanks, generators, chillers and building services under control.',
    ),
    hero: {
      title: t(
        'Makine dairesinin sesi, yaşam alanına taşınmasın.',
        'Keep the plant room’s noise out of living and working spaces.',
      ),
      subtitle: t(
        'Hidrofor, jeneratör, chiller ve tesisat titreşimini kaynağında izole ediyor; yapıya ve dairelere geçen uğultuyu ölçerek kontrol altına alıyoruz.',
        'We isolate booster pump, generator, chiller and piping vibration at the source, and measure and control the hum that reaches the structure and the flats.',
      ),
    },
    problems: [
      { id: 'booster-pump', icon: 'droplets', title: t('Hidrofor ve pompa darbesi', 'Booster pump knocks'), summary: t('Pompa devreye girip çıkarken yapıya geçen tık ve uğultu.', 'Knocks and hum passed into the structure when pumps cycle.') },
      { id: 'generator', icon: 'zap', title: t('Jeneratör gürültüsü', 'Generator noise'), summary: t('Gövde, egzoz ve havalandırma kaynaklı yüksek dB(A) seviyeleri.', 'High dB(A) levels from casing, exhaust and ventilation.') },
      { id: 'chiller', icon: 'fan', title: t('Chiller ve soğutma grupları', 'Chillers and cooling units'), summary: t('Çatı ve teras ekipmanlarının sürekli vınlaması ve titreşimi.', 'Constant droning and vibration from roof-top equipment.') },
      { id: 'piping', icon: 'cog', title: t('Tesisat ve su deposu', 'Piping and water tanks'), summary: t('Boru, kelepçe ve depo bağlantılarından yayılan yapısal ses.', 'Structure-borne noise from pipes, clamps and tank connections.') },
    ],
    solutions: [
      { id: 'isolators', icon: 'anchor', title: t('Yaylı ve elastomer izolatörler', 'Spring and elastomer isolators'), summary: t('Makinenin ağırlığı ve devrine göre hesaplanan titreşim takozları.', 'Vibration mounts sized to machine weight and speed.') },
      { id: 'inertia-base', icon: 'square-stack', title: t('Atalet kaidesi ve yüzer taban', 'Inertia bases and floating slabs'), summary: t('Ağır ekipman için yapıdan ayrılmış beton kaide.', 'Concrete bases decoupled from the structure for heavy plant.') },
      { id: 'flexible-connections', icon: 'waves', title: t('Esnek bağlantılar', 'Flexible connections'), summary: t('Boru ve kanallarda titreşimi kesen kompansatör ve askılar.', 'Compensators and hangers that stop vibration along pipes and ducts.') },
      { id: 'enclosure', icon: 'box', title: t('Akustik kabin ve susturucu', 'Acoustic enclosures and silencers'), summary: t('Jeneratör ve fanlar için kabin, menfez ve susturucu çözümleri.', 'Enclosures, louvres and silencers for generators and fans.') },
    ],
    packages: [],
    process: [
      { title: t('Keşif & ölçüm', 'Survey & measurement'), body: t('Kaynağın frekansı ve titreşim seviyesi yerinde ölçülür.', 'Source frequency and vibration level are measured on site.') },
      { title: t('Çözüm tasarımı', 'Solution design'), body: t('İzolatör seçimi ve bağlantı detayları hazırlanır.', 'Isolators are selected and connection details prepared.') },
      { title: t('Uygulama', 'Installation'), body: t('Sistem çalışma düzeni bozulmadan, planlı uygulama.', 'Planned installation with minimal downtime.') },
      { title: t('Doğrulama', 'Verification'), body: t('Uygulama sonrası tekrar ölçüm ve rapor.', 'Follow-up measurement and report.') },
    ],
    formId: 'mechanical-v1',
  },
  {
    id: 'projects',
    slug: 'proje-cozumleri',
    order: 2,
    icon: 'building-2',
    label: t('İnşaat Aşamasındaki Yapılar & Projeler', 'Buildings Under Construction & Projects'),
    teaser: t(
      'Henüz yapım aşamasındaki binalarda, betonarme ile hafif/ağır çelik taşıyıcı sistemlere göre ayrı kurgulanan katman, uygulama ve projelendirme/danışmanlık çözümleri.',
      'For buildings still under construction: layer build-ups, installation and design/consulting tailored separately to concrete and light/heavy steel structures.',
    ),
    hero: {
      title: t(
        'Projelerinizin değerini Akustik Konfor ile katlayın.',
        'Multiply the value of your projects with Acoustic Comfort.',
      ),
      subtitle: t(
        'Yapı sistemine göre tasarlanmış kütle-yay-kütle çözümleri, m² birim fiyat mantığı ve teslim tarihine sadık uygulama.',
        'Mass-spring-mass solutions designed for your structural system, transparent per-m² pricing and on-schedule delivery.',
      ),
    },
    problems: [
      { id: 'impact-floors', icon: 'footprints', title: t('Katlar arası darbe sesi', 'Impact noise between floors'), summary: t('Satış sonrası en çok şikayet edilen konu; yönetmelik ve alıcı beklentisi yükseliyor.', 'The most common post-sale complaint; regulations and buyer expectations are rising.') },
      { id: 'party-walls', icon: 'brick-wall', title: t('Daireler arası duvarlar', 'Party walls between units'), summary: t('Hafif bölme sistemlerinde hava doğuşlu ses geçişi.', 'Airborne sound transmission through lightweight partitions.') },
      { id: 'steel-structures', icon: 'construction', title: t('Hafif ve ağır çelik yapılar', 'Light & heavy steel structures'), summary: t('Düşük kütleli sistemlerde titreşim ve köprüleme problemleri.', 'Vibration and flanking in low-mass systems.') },
      { id: 'mechanical', icon: 'cog', title: t('Mekanik hacimler', 'Plant rooms'), summary: t('Asansör, hidrofor ve kazan dairelerinin konutlara etkisi.', 'Impact of lift, pump and boiler rooms on dwellings.') },
    ],
    solutions: [
      { id: 'mass-spring-mass', icon: 'waves', title: t('Kütle-Yay-Kütle prensibi', 'Mass-spring-mass principle'), summary: t('İki kütle arasında esnek bir katman: titreşim enerjisini yapıya ulaşmadan söndürür.', 'A resilient layer between two masses damps vibration energy before it reaches the structure.') },
      { id: 'concrete', icon: 'square-stack', title: t('Betonarme sistemler', 'Concrete systems'), summary: t('Yüzer şap, elastik bantlar ve kaplama sistemleri ile kütleden faydalanan çözümler.', 'Floating screeds, resilient strips and linings that make the most of mass.') },
      { id: 'steel', icon: 'construction', title: t('Hafif / ağır çelik sistemler', 'Light / heavy steel systems'), summary: t('Düşük kütleyi çok katmanlı, ayrık yapı ile telafi eden sistem kurguları.', 'Multi-layer decoupled build-ups that compensate for low mass.') },
      { id: 'per-m2', icon: 'ruler', title: t('m² birim fiyat şeffaflığı', 'Transparent per-m² pricing'), summary: t('Sistem bazında net birim fiyat; sürpriz kalem yok.', 'Clear unit price per system; no surprise line items.') },
    ],
    packages: [],
    process: [
      { title: t('Proje analizi', 'Project review'), body: t('Mimari ve statik projeleri inceleyip kritik noktaları çıkarıyoruz.', 'We review architectural and structural drawings and flag critical details.') },
      { title: t('Sistem önerisi', 'System proposal'), body: t('Yapı sistemine uygun detaylar ve m² birim fiyatlı teklif.', 'Details matched to your structural system and a per-m² quotation.') },
      { title: t('Uygulama & denetim', 'Installation & supervision'), body: t('Saha ekibimizle iş programınıza uygun uygulama.', 'Installation by our site team, in line with your programme.') },
      { title: t('Teslim', 'Handover'), body: t('Uygulama kayıtları ve satışta kullanabileceğiniz teknik dosya.', 'Installation records and a technical file you can use in sales.') },
    ],
    formId: 'projects-v1',
  },
  {
    id: 'engineering',
    slug: 'ileri-muhendislik',
    order: 3,
    icon: 'audio-waveform',
    label: t('Stüdyo & Endüstriyel Alanlar', 'Studio & Industrial Spaces'),
    teaser: t(
      'Oda içinde oda ve yüzer döşeme kurgularından sismik/elastomerik takoz ve endüstriyel titreşim/gürültü izolasyonuna kadar özel çözümler.',
      'Bespoke solutions from room-in-room and floating floors to seismic/elastomeric mounts and industrial vibration/noise isolation.',
    ),
    hero: {
      title: t('Ses ve titreşimin mühendisliği.', 'The engineering of sound and vibration.'),
      subtitle: t(
        'Kayıt stüdyolarından ev sinemalarına, preslerden üretim hatlarına: ölçüm, modelleme ve sertifikalı malzemelerle ileri düzey izolasyon.',
        'From recording studios to home cinemas, presses to production lines: advanced isolation backed by measurement, modelling and certified materials.',
      ),
    },
    problems: [
      { id: 'studio', icon: 'mic', title: t('Stüdyo ve prova odaları', 'Studios and rehearsal rooms'), summary: t('Yüksek ses basıncı ve düşük frekanslı enerji, yapı doğuşlu iletim.', 'High sound pressure, low-frequency energy and structure-borne transmission.') },
      { id: 'machinery', icon: 'factory', title: t('Makine gürültüsü ve titreşimi', 'Machine noise and vibration'), summary: t('Pres, kompresör, fan ve pompaların yapıya aktardığı titreşim.', 'Vibration transmitted by presses, compressors, fans and pumps.') },
      { id: 'workplace-noise', icon: 'activity', title: t('Çalışma alanında gürültü', 'Workplace noise exposure'), summary: t('Çalışanların maruz kaldığı ses basınç seviyesinin düşürülmesi.', 'Reducing the sound pressure level workers are exposed to.') },
      { id: 'precision', icon: 'ruler', title: t('Hassas cihaz ve makine temelleri', 'Precision equipment and machine foundations'), summary: t('Titreşime duyarlı cihazlar ve ağır makineler için ayrık temel kurguları.', 'Decoupled foundations for vibration-sensitive equipment and heavy machines.') },
    ],
    solutions: [
      { id: 'room-in-room', icon: 'box', title: t('Oda içinde oda', 'Room-in-room'), summary: t('Ana yapıdan tamamen ayrık, yaylı/elastomer mesnetli iç kabuk.', 'An inner shell fully decoupled from the structure on spring/elastomer mounts.') },
      { id: 'seismic-mounts', icon: 'anchor', title: t('Sismik takoz ve yaylı izolatörler', 'Seismic mounts and spring isolators'), summary: t('Doğal frekans hesabına göre seçilen izolatörler.', 'Isolators selected from natural-frequency calculations.') },
      { id: 'floating-floor', icon: 'layers', title: t('Yüzer döşemeler', 'Floating floors'), summary: t('Ağır makine ve stüdyo zeminleri için betonarme yüzer döşeme sistemleri.', 'Concrete floating floor systems for heavy machinery and studios.') },
      { id: 'measurement', icon: 'activity', title: t('Ölçüm ve danışmanlık', 'Measurement & consulting'), summary: t('Ses basınç seviyesi ve titreşim ölçümleri, raporlama ve hedef belirleme.', 'Sound pressure and vibration measurement, reporting and target setting.') },
    ],
    packages: [],
    process: [
      { title: t('Ölçüm', 'Measurement'), body: t('Mevcut durumun dB ve titreşim ölçümleri.', 'Baseline dB and vibration measurements.') },
      { title: t('Modelleme', 'Modelling'), body: t('Kaynak–yol–alıcı analizi ve hedef değerler.', 'Source–path–receiver analysis and target values.') },
      { title: t('Tasarım & uygulama', 'Design & installation'), body: t('İzolatör seçimi, detay çizimleri ve uygulama.', 'Isolator selection, detailing and installation.') },
      { title: t('Doğrulama', 'Verification'), body: t('Uygulama sonrası ölçüm ve rapor.', 'Post-installation measurement and report.') },
    ],
    formId: 'engineering-v1',
  },
];

export const doors: DoorInput[] = doorList.map((door) => ({ ...door, faqs: doorFaqs[door.id] }));
