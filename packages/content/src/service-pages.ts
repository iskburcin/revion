import type { ServicePagesInput } from '@zarf/schemas';
import { t } from './helpers';

/**
 * What only one service page tells (brief §6.2, brand doc §5.2; ADR-0025). Every id
 * (`scenario`, `solution`, `system`) points at `doors.ts` or `systems.ts` and is checked
 * when the content loads. Same copy rules as the doors: no figures, no guarantees.
 * TODO(abi): technical review of all statements and of the example room schedule.
 */
export const servicePages: ServicePagesInput = {
  mechanical: {
    equipment: [
      {
        scenario: 'booster-pump',
        heard: t('Devreye girişte ve çıkışta tık, çalışırken uğultu; çoğu zaman pompa odasından uzak katlarda.', 'A knock when it starts and stops, a hum while it runs; often on floors far from the pump room.'),
        path: t('Kaide, basma hattı ve boru kelepçeleri.', 'Base, delivery line and pipe clamps.'),
        treatment: t('İzolatörlü atalet kaidesi, esnek bağlantı, elastik askı ve boru geçişleri; tık sesinde çekvalf ve basınç darbesi kontrolü.', 'Inertia base on isolators, flexible connectors, resilient hangers and penetrations; for the knock, a check of the non-return valve and pressure surges.'),
      },
      {
        scenario: 'generator',
        heard: t('Jeneratörde alçak frekanslı uğultu, egzoz ve hava açıklıklarında yüksek ses; kompresörde devreye girip çıktıkça vuruntu ve titreşim.', 'Generator: low-frequency hum, loud at the exhaust and air openings. Compressor: pulsing and vibration as it cuts in and out.'),
        path: t('Şasi ve kaide, egzoz ya da basınçlı hava hattı, hava giriş ve çıkış açıklıkları.', 'Chassis and base, exhaust or compressed-air line, air inlet and outlet openings.'),
        treatment: t('İzolatör seçimi, hatlarda esnek bağlantı, egzoz ve hava susturucuları, kabin ya da oda içi yutucu kaplama.', 'Isolator selection, flexible connectors on the lines, exhaust and air silencers, an enclosure or absorbent lining in the room.'),
      },
      {
        scenario: 'chiller',
        heard: t('Çatı ya da teras altındaki mahallerde sürekli uğultu; komşu cephelerde fan sesi.', 'Constant hum in rooms below the roof or terrace; fan noise at neighbouring facades.'),
        path: t('Çatı döşemesi, boru hatları ve açık hava.', 'Roof slab, pipework and open air.'),
        treatment: t('Yaylı izolatör, esnek bağlantı; gerektiğinde hava akışını engellemeyen akustik bariyer.', 'Spring isolators, flexible connectors; where needed, an acoustic barrier that does not obstruct the airflow.'),
      },
      {
        scenario: 'production-machine',
        heard: t('Yakındaki ofislerde darbeli titreşim, çalışma alanında yüksek ses.', 'Pulsing vibration in nearby offices, high noise in the working area.'),
        path: t('Zemin ve temel, çelik taşıyıcılar, hava.', 'Floor and foundation, steel members, air.'),
        treatment: t('Makineye göre izolatör ve kaide, kabin ya da bölme, bağlantıların ayrıştırılması.', 'Isolators and base chosen for the machine, an enclosure or partition, decoupled connections.'),
      },
      {
        scenario: 'pipe-noise',
        heard: t('Hat boyunca tıslama ya da uğultu; duvar ve döşeme geçişlerinde belirginleşir.', 'Hiss or hum along the line, more noticeable at walls and floors.'),
        path: t('Boru yüzeyi, askılar ve geçişler.', 'Pipe surface, hangers and penetrations.'),
        treatment: t('Elastik askı ve geçiş; endüstriyel hatlarda boru ceketleme.', 'Resilient hangers and penetrations; pipe lagging on industrial lines.'),
      },
      {
        scenario: 'ventilation',
        heard: t('Menfezde sürekli fan uğultusu ya da hava hışırtısı.', 'Constant fan hum or air hiss at the grille.'),
        path: t('Kanal içi, kanal yüzeyi ve fan mesnetleri.', 'Inside the duct, the duct surface and the fan supports.'),
        treatment: t('Kanal susturucusu, esnek kanal bağlantısı, fan izolatörü; hava hızı ve menfez kontrolü.', 'Duct silencer, flexible duct connector, fan isolators; a check of air speed and grilles.'),
      },
    ],
    stages: [
      {
        id: 'source',
        title: t('Kaynakta: makineyi yapıdan ayırmak', 'At the source: separating the machine from the structure'),
        body: t(
          'İlk karar burada verilir. Makine, kaidesiyle birlikte elastik elemanların üzerine alınır; böylece hareketinin yapıya geçen bölümü azalır. Uygun izolatör ekipmanın ağırlığından, devrinden ve bastığı döşemeden çıkar.',
          'The first decision is made here. The machine and its base are placed on resilient elements, so less of its movement enters the structure. The right isolator follows from the weight, the speed and the slab it stands on.',
        ),
        solutions: ['mounts', 'inertia-base'],
        system: 'spring-base',
      },
      {
        id: 'path',
        title: t('İletim yolunda: boru, askı ve geçişler', 'Along the path: pipes, hangers and penetrations'),
        body: t(
          'İzolatör üzerindeki bir pompa, rijit bir boruyla hâlâ binaya bağlı olabilir. Bağlantı, askı, kelepçe ve geçişleri hat boyunca sırayla ele alırız.',
          'A pump on isolators can still be tied to the building by a rigid pipe. We work along the line: connectors, hangers, clamps and penetrations.',
        ),
        solutions: ['flexible-connections', 'hangers', 'pipe-lagging'],
        system: 'pipe-hangers',
      },
      {
        id: 'air',
        title: t('Havada: kabin, susturucu ve havalandırma', 'In the air: enclosure, silencer and ventilation'),
        body: t(
          'Titreşim ayrıştırıldıktan sonra makinenin havaya yaydığı ses kalır. Kabin ve susturucu, ekipmanın ihtiyaç duyduğu hava ve bakım erişimiyle birlikte tasarlanır.',
          'Once vibration has been separated, the sound radiated into the air remains. Enclosure and silencers are designed together with the airflow and maintenance access the equipment needs.',
        ),
        solutions: ['enclosures'],
        system: 'enclosure-silencer',
      },
    ],
    selection: [
      { item: t('Çalışma ağırlığı ve ağırlık merkezi', 'Operating weight and centre of gravity'), why: t('Su ve yakıt dahil yükün her izolatöre nasıl dağıldığını gösterir.', 'Shows how the load, water and fuel included, is shared between the isolators.') },
      { item: t('Devir ve çalışma aralığı', 'Speed and operating range'), why: t('En düşük devir, kontrol edilecek en düşük frekansı belirler.', 'The lowest speed sets the lowest frequency to control.') },
      { item: t('Mesnet noktaları', 'Support points'), why: t('İzolatör sayısını, yerini ve kaide gereğini belirler.', 'Decide the number and position of isolators and whether a base is needed.') },
      { item: t('Yerleşim: zemin, ara kat ya da çatı', 'Location: ground, upper floor or roof'), why: t('Esnek bir döşemede döşemenin kendi sehimi de hesaba katılır.', 'On a flexible slab, the deflection of the slab itself is taken into account.') },
      { item: t('Bağlantılar: boru, kanal, egzoz, elektrik', 'Connections: pipe, duct, exhaust, electrical'), why: t('Her rijit bağlantı izolatörü atlayan bir yoldur.', 'Every rigid connection is a path that bypasses the isolator.') },
      { item: t('Ortam koşulları', 'Environment'), why: t('Sıcaklık, nem, yağ ve dış hava, elastomer ve kaplama seçimini etkiler.', 'Temperature, moisture, oil and weather affect the choice of elastomer and coating.') },
    ],
  },
  building: {
    kinds: [
      {
        id: 'airborne',
        title: t('Hava doğuşlu ses', 'Airborne sound'),
        examples: t('Konuşma, televizyon, müzik', 'Speech, television, music'),
        clue: t('Sesin içeriği seçilir; bir duvara ya da aralığa yaklaştıkça belirginleşir.', 'You can make out the content; it gets clearer near one wall or gap.'),
        travels: t('Ses dalgası duvarı titreştirir, duvar da sesi diğer odaya yeniden yayar. Aralıklardan doğrudan geçer.', 'The sound wave makes the wall vibrate and the wall radiates it again into the next room. It passes straight through gaps.'),
        response: t('Kütle, ayrıştırma, boşlukta yutucu katman ve sızdırmazlık.', 'Mass, decoupling, absorption in the cavity and airtightness.'),
        noise: 'airborne',
        scenarios: ['neighbour-wall'],
      },
      {
        id: 'impact',
        title: t('Darbe sesi', 'Impact sound'),
        examples: t('Ayak sesi, sandalye, düşen eşya', 'Footsteps, chairs, dropped objects'),
        clue: t('Kısa, tok vuruşlar; tavandan geldiği düşünülür ama duvarlarda da hissedilir.', 'Short, dull thuds; it seems to come from the ceiling but is noticeable in the walls too.'),
        travels: t('Darbe döşemeyi doğrudan titreştirir. Ses alttaki odada tavandan ve ona bağlı duvarlardan yayılır.', 'The impact makes the slab vibrate directly. Below, sound radiates from the ceiling and the walls connected to it.'),
        response: t('Öncelikle üst katta yüzer döşeme; mümkün değilse altta elastik askılı tavan.', 'First a floating floor upstairs; if that is not possible, a resiliently hung ceiling below.'),
        noise: 'impact',
        scenarios: ['footsteps', 'under-floor'],
      },
      {
        id: 'structure',
        title: t('Yapısal titreşim', 'Structure-borne vibration'),
        examples: t('Asansör, hidrofor, gider ve su boruları', 'Lift, booster pump, drain and water pipes'),
        clue: t('Belirli saatlerde ya da ekipman çalışınca başlar; kaynağından uzakta da duyulur.', 'It starts at certain times or when equipment runs, and is heard far from its source too.'),
        travels: t('Ekipman ya da boru, bağlandığı noktadan yapıyı titreştirir. Titreşim taşıyıcılar boyunca ilerler.', 'Equipment or a pipe makes the structure vibrate where it is fixed. The vibration travels along the structure.'),
        response: t('Kaynakta izolatör, boruda elastik askı ve geçiş; oda kaplaması ikinci adımdır.', 'Isolators at the source, resilient hangers and penetrations on pipes; lining the room is the second step.'),
        noise: 'machine',
        scenarios: ['lift-plumbing'],
      },
    ],
    surfaces: [
      {
        id: 'wall',
        title: t('Duvar', 'Wall'),
        solution: 'decoupled-wall',
        drawing: 'decoupled-frame',
        note: t('Hava doğuşlu seste ilk akla gelen yüzeydir; döşeme ve tavan yolu kontrol edilmeden karar verilmez.', 'The first surface people think of for airborne sound; the floor and ceiling paths are checked before deciding.'),
      },
      {
        id: 'floor',
        title: t('Döşeme', 'Floor'),
        solution: 'floating-screed',
        drawing: 'floating-floor',
        note: t('Ses üst kattan geliyorsa üst dairenin zemininde çalışmak gerekir. Bu mümkün değilse aşağıdaki tavan çözümü değerlendirilir.', 'If the noise comes from upstairs, the work has to be done on the floor of the flat above. If that is not possible, the ceiling solution below is considered.'),
      },
      {
        id: 'ceiling',
        title: t('Tavan', 'Ceiling'),
        solution: 'resilient-ceiling',
        drawing: {
          id: 'resilient-ceiling',
          alt: t(
            'Elastik askılı tavan kesiti: taşıyıcı döşemeden elastik askılarla sarkan karkas, boşlukta mineral yün, altta çift kat levha ve duvar kenarında elastik derz.',
            'Section of a resiliently hung ceiling: a frame hung from the slab on resilient hangers, mineral wool in the cavity, double boarding below and an elastic joint at the wall.',
          ),
          parts: [
            t('Taşıyıcı döşeme', 'Structural slab'),
            t('Elastik askı', 'Resilient hanger'),
            t('Boşlukta mineral yün', 'Mineral wool in the cavity'),
            t('Çift kat levha', 'Double boarding'),
            t('Duvar kenarında elastik derz', 'Elastic joint at the wall'),
          ],
        },
        note: t('Üst kata girilemediğinde uygulanır. Duvarlardan inen ses bu katmanı atlar, bu yüzden beklenti keşifte konuşulur.', 'Used when the flat above cannot be accessed. Sound coming down the walls bypasses it, so expectations are discussed during the survey.'),
      },
    ],
    bridges: [
      { title: t('Duvara değen şap', 'Screed touching the wall'), body: t('Kenar bandı eksik ya da kesilmişse yüzer döşeme duvara bağlanır.', 'If the edge strip is missing or cut away, the floating floor is tied to the wall.') },
      { title: t('İki katmanı birleştiren vida ya da profil', 'A screw or stud joining two layers'), body: t('Ayrı durması gereken iki kütleyi tek parça hâline getirir.', 'It turns two masses that should stay apart into one.') },
      { title: t('Karşılıklı priz ve buat kutuları', 'Back-to-back socket boxes'), body: t('Duvarın en ince noktası iki yüzde aynı yere denk gelir.', 'The thinnest point of the wall falls in the same place on both faces.') },
      { title: t('Yalıtımsız boru ve kanal geçişi', 'Untreated pipe and duct penetrations'), body: t('Hem aralıktan hava sesi hem de borudan titreşim geçer.', 'Airborne sound passes through the gap and vibration through the pipe.') },
      { title: t('Asma tavanda biten bölme duvar', 'A partition that stops at the suspended ceiling'), body: t('Ses duvarın üstünden, tavan boşluğundan dolaşır.', 'Sound goes over the top of the wall through the ceiling void.') },
      { title: t('Kapı altı ve doğrama çevresi', 'Under the door and around frames'), body: t('Kapı ya da pencerenin çevresindeki aralık, duvarın yalıtımını sınırlar.', 'The gap around a door or window limits what the wall can achieve.') },
    ],
    roomSchedule: [
      { room: t('Yatak odası', 'Bedroom'), adjacent: t('Komşu dairenin salonu', 'Neighbour’s living room'), sound: t('Hava doğuşlu', 'Airborne'), system: t('Bağımsız karkaslı duvar kaplaması', 'Wall lining on an independent frame') },
      { room: t('Salon', 'Living room'), adjacent: t('Üst kattaki daire', 'Flat above'), sound: t('Darbe', 'Impact'), system: t('Üst döşemede kenar bantlı yüzer şap', 'Floating screed with edge strips on the floor above') },
      { room: t('Yatak odası', 'Bedroom'), adjacent: t('Asansör kuyusu', 'Lift shaft'), sound: t('Yapısal titreşim', 'Structure-borne'), system: t('Ray ve makine bağlantılarında ayrıştırma, bağımsız karkas', 'Decoupled rail and machine fixings, independent frame') },
      { room: t('Salon', 'Living room'), adjacent: t('Üst kattaki dairenin ıslak hacmi', 'Bathroom of the flat above'), sound: t('Tesisat', 'Services'), system: t('Gider borusunda ceket, astarlı kelepçe ve elastik döşeme geçişi', 'Lagged drain pipe, lined clamps and resilient floor penetration') },
    ],
  },
  commercial: {
    jobs: [
      {
        id: 'insulation',
        title: t('Yalıtım: mekândan çıkan ve mekâna giren ses', 'Insulation: sound leaving and entering the space'),
        question: t('Komşu sizi, siz yan odayı duyuyor musunuz?', 'Do the neighbours hear you, or do you hear the next room?'),
        body: t(
          'Sesin bir mahalden diğerine geçişiyle ilgilidir. Kütle, ayrıştırma ve sızdırmazlık gerektirir; kaplamanın yumuşaklığı burada belirleyici değildir.',
          'This is about sound passing from one space to another. It needs mass, decoupling and airtightness; how soft the lining is does not decide it.',
        ),
        means: [t('Ayrık duvar ve tavan', 'Decoupled walls and ceiling'), t('Yüzer döşeme', 'Floating floor'), t('Akustik kapı ve havalandırma detayı', 'Acoustic door and ventilation detail'), t('Hoparlör ve ekipman ayrıştırması', 'Decoupled loudspeakers and equipment')],
      },
      {
        id: 'room-acoustics',
        title: t('Hacim akustiği: mekânın içindeki ses', 'Room acoustics: the sound inside the space'),
        question: t('İçeride konuşma karışıyor, ses çınlıyor mu?', 'Does speech blur or the room ring?'),
        body: t(
          'Sesin aynı mahal içinde ne kadar sürede söndüğü ve nereden yansıdığıyla ilgilidir. Yutucu ve dağıtıcı yüzeylerin miktarı, yeri ve türüyle çözülür.',
          'This is about how long sound lingers in the same room and where it is reflected. The amount, position and type of absorbing and diffusing surfaces solve it.',
        ),
        means: [t('Tavan ve duvarda yutucu yüzey', 'Absorbent ceiling and wall surfaces'), t('Bas yutucular', 'Bass absorbers'), t('Dağıtıcı yüzeyler', 'Diffusing surfaces'), t('Yerleşim ve mobilya', 'Layout and furniture')],
      },
    ],
    venues: [
      {
        scenario: 'restaurant-bar',
        outward: t('Müziğin bas bölgesi ve kalabalık sesi. Hoparlörün yapıya bağlandığı nokta, giriş kapısı ve mutfak havalandırması ilk bakılan yerlerdir.', 'The bass of the music and crowd noise. Where the loudspeakers are fixed, the entrance door and the kitchen ventilation are looked at first.'),
        inward: t('Sert yüzeylerde biriken uğultu. Tavanda ve oturma alanı çevresinde yutucu yüzeyle konuşma rahatlar.', 'Noise building up between hard surfaces. Absorption on the ceiling and around the seating makes conversation easier.'),
      },
      {
        scenario: 'office-meeting',
        outward: t('Konuşma gizliliği. Bölme duvarın asma tavan üstünde de sürmesi ve kapının sızdırmazlığı duvar kadar önemlidir.', 'Speech privacy. The partition continuing above the suspended ceiling and the seals of the door matter as much as the wall.'),
        inward: t('Görüntülü görüşmede anlaşılırlık. Tavan ile en az bir duvarda dengeli yutuculuk planlanır.', 'Clarity on video calls. Balanced absorption is planned on the ceiling and at least one wall.'),
      },
      {
        scenario: 'gym',
        outward: t('Düşen ağırlık ve koşu bandının darbesi. Bölgeye göre seçilen yüzer döşeme gerekir; ince kauçuk kaplama ağır darbede sınırlı kalabilir.', 'The impact of dropped weights and treadmills. It takes a floating floor chosen per zone; thin rubber matting can be limited under heavy impacts.'),
        inward: t('Müzik ve eğitmen sesinin anlaşılırlığı. Darbeye dayanıklı yutucular üst duvar ve tavana yerleştirilir.', 'Clarity of music and the instructor’s voice. Impact-resistant absorbers go on the upper walls and ceiling.'),
      },
      {
        scenario: 'recording-studio',
        outward: t('İki yönlü yalıtım: dışarıdan kayda, içeriden komşuya. Davul ve bas gibi kaynaklarda box-in-box değerlendirilir.', 'Insulation both ways: from outside into the recording and from inside to the neighbours. For drums and bass, box-in-box is considered.'),
        inward: t('Erken yansımalar, bas birikimi ve dengeli çınlama. Kontrol odası ile kayıt odasının hedefi farklıdır.', 'Early reflections, bass build-up and balanced reverberation. Control room and live room have different targets.'),
      },
      {
        scenario: 'home-cinema',
        outward: t('Subwoofer’ın yapıya teması ve oda kapısı. Bas, yatak odalarına çoğunlukla döşeme ve duvardan ulaşır.', 'The subwoofer’s contact with the structure and the room door. Bass usually reaches the bedrooms through floor and walls.'),
        inward: t('Yan duvar ve tavan yansımaları, dinleme noktasındaki bas dengesi.', 'Side-wall and ceiling reflections, and the bass balance at the listening position.'),
      },
      {
        scenario: 'hall',
        outward: t('Bitişik salonlara geçiş. Hareketli bölmede ray üstü ve taban contası zayıf noktadır.', 'Sound passing to adjacent halls. With movable partitions, the space above the track and the floor seal are the weak points.'),
        inward: t('Çınlama süresi hacme ve kullanıma göre hedeflenir; konuşma ve müzik aynı ayarı istemez.', 'The reverberation time is targeted for the volume and the use; speech and music do not want the same setting.'),
      },
    ],
    boxInBox: {
      drawing: {
        id: 'box-in-box',
        alt: t(
          'Oda içinde oda kesiti: ana yapının içinde, elastik mesnetli yüzer döşemeye oturan ve ana yapıya değmeyen iç duvar ile tavan; çift kapı ve susturuculu havalandırma.',
          'Section of a room within a room: inner walls and ceiling standing on a floating floor with resilient bearings and not touching the main structure; double doors and ventilation through a silencer.',
        ),
        parts: [
          t('Ana yapı', 'Main structure'),
          t('Elastik mesnet üzerinde yüzer döşeme', 'Floating floor on resilient bearings'),
          t('Yüzer döşemeye oturan iç duvar', 'Inner wall standing on the floating floor'),
          t('İç duvarların taşıdığı iç tavan', 'Inner ceiling carried by the inner walls'),
          t('Ardışık iki kapı', 'Two doors in sequence'),
          t('Susturuculu, esnek bağlantılı havalandırma', 'Ventilation with silencer and flexible connection'),
        ],
      },
      whenNeeded: [
        t('Davul, bas ya da yüksek sesli müzik, uyunan veya kayıt yapılan bir mahalle komşuysa', 'Drums, bass or loud music next to a room where people sleep or record'),
        t('Ses, tek yüzeyden değil yapının tamamından dolaşıyorsa', 'Sound travels around through the whole structure, not one surface'),
        t('Dış gürültünün kayda girmemesi gerekiyorsa', 'Outside noise has to be kept out of a recording'),
      ],
      whenNot: [
        t('Sorun yalnızca içerideki yankıysa', 'The only problem is echo inside the room'),
        t('Baskın yol tek bir kapı, menfez ya da duvarsa', 'The dominant path is a single door, vent or wall'),
        t('Kat yüksekliği ya da döşeme taşıma kapasitesi iç kabuğa izin vermiyorsa', 'The storey height or floor capacity does not allow an inner shell'),
      ],
    },
    reverberation: {
      drawing: {
        id: 'room-reflections',
        alt: t(
          'Bir odanın kesiti: kaynaktan dinleyiciye doğrudan ses, sert zeminden yansıma, tavanda yutucu panel ve arka duvarda dağıtıcı yüzey.',
          'Section of a room: direct sound from source to listener, a reflection off the hard floor, an absorbent panel on the ceiling and a diffuser on the rear wall.',
        ),
        parts: [
          t('Doğrudan ses', 'Direct sound'),
          t('Sert yüzeyden yansıma', 'Reflection off a hard surface'),
          t('Yutucu panel: yansıma zayıflar', 'Absorbent panel: the reflection is weakened'),
          t('Dağıtıcı yüzey: yansıma yayılır', 'Diffuser: the reflection is scattered'),
        ],
      },
      materials: [
        {
          name: t('Gözenekli yutucu: mineral yün panel, akustik sünger, kumaş kaplı panel', 'Porous absorber: mineral wool panel, acoustic foam, fabric-covered panel'),
          use: t('Orta ve yüksek frekanslarda yankıyı ve yansımayı azaltır.', 'Reduces echo and reflections at mid and high frequencies.'),
          limit: t('İnce panel bas seslerde sınırlı kalır; etkisi kalınlığa ve duvarla arasındaki boşluğa bağlıdır.', 'A thin panel does little for bass; its effect depends on thickness and on the gap behind it.'),
        },
        {
          name: t('Bas yutucu: panel ve rezonatör tipi', 'Bass absorber: panel and resonator types'),
          use: t('Küçük odalarda belirli bas frekanslarındaki birikimi azaltır.', 'Reduces the build-up at particular bass frequencies in small rooms.'),
          limit: t('Ayarlandığı aralıkta çalışır; yeri ve ayarı odaya göre belirlenir.', 'It works in the range it is tuned to; position and tuning are set for the room.'),
        },
        {
          name: t('Dağıtıcı yüzey', 'Diffusing surface'),
          use: t('Sesi büyük ölçüde yutmadan farklı yönlere dağıtır, mekânın canlılığını korumaya yardımcı olur.', 'Scatters sound in different directions without absorbing much of it and helps keep the room lively.'),
          limit: t('Etkisi için dinleyiciyle arasında mesafe gerekir; çok küçük odada öncelik yutucudadır.', 'It needs some distance to the listener; in a very small room absorption comes first.'),
        },
      ],
    },
  },
};
