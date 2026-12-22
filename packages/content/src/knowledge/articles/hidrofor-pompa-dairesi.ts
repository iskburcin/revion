import { ARTICLE_CATEGORIES, PUBLISHED_AT, type Article } from './types';

export const pumpRoom: Article = {
  slug: 'hidrofor-pompa-dairesi-titresim-gurultu',
  doors: ['mechanical', 'building'],
  publishedAt: PUBLISHED_AT,
  tr: {
    title: 'Hidrofor ve pompa dairelerinde titreşim ve gürültü nasıl oluşur?',
    excerpt:
      'Bodrumdaki pompa neden üst kattaki yatak odasında duyulur? Sesin kaynağı tek, yolu birden fazladır: kaide, boru, askı ve hava.',
    seo: {
      title: 'Hidrofor ve pompa dairesinde titreşim ve gürültü',
      description:
        'Hidrofor ve pompa sesinin yapıya geçtiği yollar: kaide, boru, askı ve hava. Titreşim nasıl değerlendirilir, hangi önlem hangi yola yöneliktir?',
    },
    category: ARTICLE_CATEGORIES.mechanical.tr,
    tags: ['hidrofor', 'pompa', 'titreşim', 'mekanik oda'],
    body: `## Ses pompada başlar, yapı boyunca taşınır {#ses-pompada-baslar-yapi-boyunca-tasinir}

Bir pompa çalışırken iki tür enerji üretir. Birincisi gövdeden, motordan ve fandan havaya yayılan sestir; pompa dairesinin içinde duyduğunuz budur. İkincisi pompanın döner parçalarından kaideye ve borulara geçen titreşimdir. Üst katlarda rahatsızlık yaratan çoğu zaman ikincisidir.

Titreşimin temel frekansı dönüş hızına bağlıdır. Dakikada 2.900 devirle dönen bir pompada bu yaklaşık 48 Hz, 1.450 devirde yaklaşık 24 Hz'dir. Kanat geçişi, akış türbülansı, kavitasyon ve rulman aşınması buna daha yüksek frekanslı bileşenler ekler.

## Yapısal titreşim nedir? {#yapisal-titresim}

Makine, pompa, jeneratör gibi kaynakların, kendi hareketini bağlı olduğu yapıya mekanik olarak aktarmasıdır. Bu titreşim yapı boyunca ilerler, başka katlarda ya da odalarda duvarı ve döşemeyi titreştirerek yeniden ses hâline gelir. Bu yüzden ses, pompa dairesine komşu olmayan bir odada da duyulabilir.

## Titreşim yapıya hangi yollardan geçer? {#titresim-yapiya-hangi-yollardan-gecer}

- **Kaide:** Pompa döşemeye rijit bağlıysa ya da altındaki elastik eleman yüke uygun değilse titreşim doğrudan betona geçer.
- **Boru hattı:** Pompa izolatör üzerinde dursa bile sert boru bağlantısı titreşimi kolektöre ve düşey ana boruya taşır. Basınç dalgaları suyun içinden de ilerler.
- **Askı, kelepçe ve geçişler:** Boru duvara ya da tavana sert kelepçeyle bağlandığında her bağlantı noktası yeni bir geçiş noktası olur.
- **Hava:** Oda içindeki ses kapı, havalandırma açıklığı ve şaft boşluğundan komşu mahallere yayılır.

Yollardan yalnızca birini ele almak çoğu zaman sonucu sınırlar. İzolatöre alınan ama boruları rijit kalan bir pompa bunun sık görülen örneğidir. Ayrıntılar için [boru tesisatında titreşim ve ses iletimi](/bilgi-merkezi/boru-tesisatinda-titresim-ve-ses/) yazısına bakabilirsiniz.

## Belirtiler ne anlatır? {#belirtiler-ne-anlatir}

- Su kullanıldığında başlayan ve kesilince biten uğultu, pompanın çalışmasıyla ilişkili olabilir.
- Pompanın durduğu anda duyulan vuruntu, çekvalf kapanmasını ya da koç darbesini düşündürür.
- Yalnızca belirli bir devirde artan ses, bir yapı ya da boru elemanının rezonansına işaret edebilir. Frekans konvertörlü sistemlerde devir değiştiği için bu durum aralıklı görülür.

Bunlar birer ipucudur; teşhis yerinde inceleme ve gerektiğinde ölçümle konur.

## Çelik karkas yapılarda neden daha uzağa taşınır? {#celik-karkas-ses-sorunu}

Çelik elemanlar sesi ve titreşimi çok iyi iletir. Bu yüzden makine, asansör ya da ayak sesi gibi kaynaklardan gelen titreşim, yapının başka bölgelerinde duyulabilir. Betonarme de rijit olduğu için titreşimi taşır. Elastik mesnet, yüzer döşeme ve ayrık tavan gibi çözümler taşıyıcı sisteme göre seçilir.

## Nasıl ele alınır: kaynak, yol, alıcı {#nasil-ele-alinir-kaynak-yol-alici}

1. **Kaynakta:** Ekipmanın balansı, rulmanları ve çalışma noktası kontrol edilir; bakım gerektiren bir arıza izolasyonla çözülmez.
2. **Kaidede:** İzolatör, ağırlık ve devir verisine göre seçilir. Gerektiğinde atalet kaidesi eklenir.
3. **Boru hattında:** Esnek bağlantı, titreşim izolasyonlu askı ve sert temas içermeyen duvar geçişleri kullanılır.
4. **Oda kabuğunda:** Kapı, havalandırma açıklığı ve şaftların sızdırmazlığı ele alınır; gerekirse susturucu kullanılır.
5. **Alıcıda:** Etkilenen odada yapılan işlem genellikle son sırada düşünülür, çünkü yapısal titreşim odaya birden fazla yüzeyden ulaşabilir.

Jeneratör ve kompresör odalarında aynı mantık geçerlidir. Egzoz ve havalandırma açıklıkları burada ayrıca önem kazanır.

## Değerlendirme için hangi bilgiler işe yarar? {#degerlendirme-icin-hangi-bilgiler-ise-yarar}

Pompanın etiket bilgisi (güç, devir, ağırlık), kaidenin ve boru bağlantılarının fotoğrafları, sesin duyulduğu oda ve saatler iyi bir başlangıçtır. Mekanik odalar için çalışma alanlarımızı [Mekanik ve Endüstriyel Akustik](/mekanik-endustriyel/) sayfasında bulabilirsiniz.`,
  },
  en: {
    title: 'How do vibration and noise arise in booster pump rooms?',
    excerpt:
      'Why is a basement pump heard in a bedroom upstairs? The source is one, the paths are several: base, pipe, hanger and air.',
    seo: {
      title: 'Vibration and noise in booster pump rooms',
      description:
        'The paths by which pump noise enters a building: base, pipe, hanger and air. How vibration is assessed and which measure addresses which path.',
    },
    category: ARTICLE_CATEGORIES.mechanical.en,
    tags: ['booster pump', 'pump', 'vibration', 'plant room'],
    body: `## The sound starts at the pump and travels through the building {#ses-pompada-baslar-yapi-boyunca-tasinir}

A running pump produces two kinds of energy. The first is sound radiated into the air by the casing, motor and fan; this is what you hear inside the pump room. The second is vibration passed from the rotating parts to the base and the pipes. The disturbance on the upper floors is usually the second.

The basic frequency of the vibration depends on the speed. At 2,900 revolutions per minute it is about 48 Hz, at 1,450 about 24 Hz. Blade passing, flow turbulence, cavitation and bearing wear add higher-frequency components.

## What is structure-borne vibration? {#yapisal-titresim}

It is when sources such as machines, pumps or generators transfer their own motion mechanically to the structure they are attached to. The vibration travels through the building and becomes sound again by making walls and floors vibrate in other rooms. That is why it can be heard in a room that is not next to the pump room.

## Which paths does the vibration take? {#titresim-yapiya-hangi-yollardan-gecer}

- **Base:** if the pump is fixed rigidly to the slab, or the elastic element under it does not suit the load, vibration passes straight into the concrete.
- **Pipework:** even with the pump on isolators, a rigid pipe connection carries vibration to the manifold and the riser. Pressure waves also travel through the water itself.
- **Hangers, clamps and penetrations:** every rigid clamp on a wall or ceiling is another entry point.
- **Air:** sound in the room spreads through the door, ventilation openings and shafts.

Treating only one of these paths usually limits the result. A pump on isolators with rigid pipes is a common example. See [vibration and sound in pipework](/bilgi-merkezi/boru-tesisatinda-titresim-ve-ses/) for details.

## What do the symptoms tell you? {#belirtiler-ne-anlatir}

- A hum that starts and stops with water use may be linked to the pump running.
- A knock when the pump stops suggests a closing check valve or water hammer.
- Noise that rises only at a certain speed may point to resonance of a building or pipe element. With variable-speed drives this comes and goes, because the speed changes.

These are clues. The diagnosis is made by inspection on site and, where needed, by measurement.

## Why does it travel further in steel frame buildings? {#celik-karkas-ses-sorunu}

Steel members transmit sound and vibration very well. So vibration from machines, lifts or footsteps can be heard in other parts of the building. Reinforced concrete is stiff and carries vibration too. Elastic bearings, floating floors and decoupled ceilings are chosen to suit the structure.

## The approach: source, path, receiver {#nasil-ele-alinir-kaynak-yol-alici}

1. **At the source:** the balance, bearings and operating point of the equipment are checked; isolation does not fix a maintenance fault.
2. **At the base:** isolators are selected from weight and speed data, with an inertia base where needed.
3. **Along the pipes:** flexible connections, isolated hangers and wall penetrations without rigid contact.
4. **At the room envelope:** airtightness of the door, ventilation openings and shafts, with silencers where needed.
5. **At the receiver:** work in the affected room usually comes last, because structure-borne vibration can reach it through several surfaces.

The same logic applies to generator and compressor rooms, where exhaust and ventilation openings matter as well.

## What information helps the assessment? {#degerlendirme-icin-hangi-bilgiler-ise-yarar}

The pump's nameplate data (power, speed, weight), photos of the base and pipe connections, and the room and times where the noise is heard are a good start. Our work in plant rooms is described on the [Mechanical and Industrial Acoustics](/mekanik-endustriyel/) page.`,
  },
};
