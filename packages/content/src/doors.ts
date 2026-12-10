import type { DoorInput } from '@revion/schemas';
import { doorFaqs } from './faqs';
import { t } from './helpers';

/**
 * The five lobby doors (brief v3 §2, §5; ADR-0013). Ids are stable keys: `engineering`
 * is the Studio & Cinema door. Each audience only sees its own language and offers.
 * Phase 2: "Doors" collection in the CMS. Claims marked TODO(client) need a source.
 */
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
      { id: 'footsteps', icon: 'footprints', title: t('Üst kat ayak sesi', 'Footsteps from upstairs'), summary: t('Topuk sesi, sandalye çekme, düşen eşya.', 'Heels, dragging chairs, dropped objects.') },
      { id: 'neighbour-wall', icon: 'brick-wall', title: t('Komşu duvarından konuşma, müzik, TV', 'Voices, music or TV through the party wall'), summary: t('Komşunun sesi duvardan geçiyor.', 'The neighbour’s sound comes through the wall.') },
      { id: 'under-floor', icon: 'square-stack', title: t('Zemin ve parke altı', 'Under the floor and parquet'), summary: t('Sizin adımlarınız alt kata gidiyor ya da zemin ses yapıyor.', 'Your footsteps reach downstairs, or the floor itself is noisy.') },
      { id: 'lift-plumbing', icon: 'droplets', title: t('Asansör ve tesisat sesi', 'Lift and plumbing noise'), summary: t('Asansör, gider borusu ve su tesisatından gelen ses.', 'Noise from the lift, drain pipes and water lines.') },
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
    solutions: [
      { id: 'room-in-room', icon: 'box', title: t('Oda içinde oda', 'Room-in-room'), summary: t('Ana yapıdan tamamen ayrık, yaylı/elastomer mesnetli iç kabuk.', 'An inner shell fully decoupled from the structure on spring/elastomer mounts.') },
      { id: 'floating-floor', icon: 'layers', title: t('Yüzer döşeme', 'Floating floor'), summary: t('Zemini yapıdan elastik katmanla ayıran döşeme.', 'A floor separated from the structure by a resilient layer.') },
      { id: 'double-shell', icon: 'square-stack', title: t('Çift kabuk', 'Double shell'), summary: t('Duvar ve tavanda birbirine değmeyen iki ayrı katman.', 'Two separate layers on walls and ceiling that never touch.') },
      { id: 'doors-ventilation', icon: 'wind', title: t('Kapı ve havalandırma detayları', 'Door and ventilation details'), summary: t('Ses en kolay sızıntıdan geçer: kapı, menfez ve kanal detayları.', 'Sound escapes through leaks first: door, vent and duct details.') },
    ],
    packages: [],
    process: [
      { title: t('Yerinde keşif ve ölçüm', 'On-site survey and measurement'), body: t('Odayı, yapıyı ve sesin yolunu yerinde inceleriz.', 'We inspect the room, the structure and the sound path on site.') },
      { title: t('Katman kurgusu ve hesap', 'Layer build-up and calculation'), body: t('Yapıya ve hedefe uygun katmanlar seçilir.', 'Layers are chosen for the structure and the target.') },
      { title: t('Temiz ve planlı uygulama', 'Clean, planned installation'), body: t('Kapı ve havalandırma detayları dahil uygulama.', 'Installation including door and ventilation details.') },
      { title: t('Sonucu doğrulama', 'Verifying the result'), body: t('Uygulama sonrası kontrol ve gerektiğinde ölçüm.', 'A post-installation check and, where needed, measurement.') },
    ],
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
    solutions: [
      { id: 'insulation', icon: 'layers', title: t('Ses yalıtımı', 'Sound insulation'), summary: t('Duvar, döşeme ve tavanda katman kurgusu: çekirdek işimiz.', 'Wall, floor and ceiling build-ups: our core work.') },
      { id: 'machinery', icon: 'fan', title: t('Mekanik ekipman', 'Building services'), summary: t('Klima, havalandırma ve mutfak ekipmanının titreşim izolasyonu.', 'Vibration isolation for HVAC, ventilation and kitchen equipment.') },
      { id: 'room-acoustics', icon: 'audio-waveform', title: t('Mekân akustiği', 'Room acoustics'), summary: t('Yankı ve anlaşılırlık için uzman ortaklarımızla, tek sözleşme içinde.', 'Reverberation and clarity with specialist partners, within one contract.') },
    ],
    packages: [],
    process: [
      { title: t('Yerinde keşif ve ölçüm', 'On-site survey and measurement'), body: t('Mekânı, komşu sınırlarını ve ses kaynaklarını inceleriz.', 'We inspect the venue, its neighbours and the noise sources.') },
      { title: t('Katman kurgusu ve hesap', 'Layer build-up and calculation'), body: t('Yalıtım ve gerekiyorsa mekân akustiği tek planda.', 'Insulation and, if needed, room acoustics in one plan.') },
      { title: t('Temiz ve planlı uygulama', 'Clean, planned installation'), body: t('İşletmenizin çalışma düzenine göre planlanır.', 'Scheduled around your business hours.') },
      { title: t('Sonucu doğrulama', 'Verifying the result'), body: t('Uygulama sonrası kontrol ve gerektiğinde ölçüm.', 'A post-installation check and, where needed, measurement.') },
    ],
    formId: 'commercial-v1',
  },
];

export const doors: DoorInput[] = doorList.map((door) => ({ ...door, faqs: doorFaqs[door.id] }));
