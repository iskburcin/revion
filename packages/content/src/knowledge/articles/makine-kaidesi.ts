import { ARTICLE_CATEGORIES, PUBLISHED_AT, type Article } from './types';

export const machineBase: Article = {
  slug: 'makine-kaidesi-yayli-izolator-secimi',
  doors: ['mechanical'],
  publishedAt: PUBLISHED_AT,
  tr: {
    title: 'Makine kaidesi ve yaylı izolatör seçimi neden önemlidir?',
    excerpt:
      'Yanlış seçilen bir takoz titreşimi azaltmak yerine büyütebilir. Seçimi belirleyen ağırlık, devir ve doğal frekans arasındaki ilişkidir.',
    seo: {
      title: 'Makine kaidesi ve yaylı izolatör seçimi',
      description:
        'Takoz ve yaylı izolatör nasıl çalışır, doğal frekans neden belirleyicidir, atalet kaidesi ne zaman gerekir? Seçimde bakılan veriler.',
    },
    category: ARTICLE_CATEGORIES.mechanical.tr,
    tags: ['takoz', 'yaylı izolatör', 'atalet kaidesi', 'doğal frekans'],
    body: `## Takoz nasıl çalışır? {#takoz-nasil-calisir}

Takoz (titreşim izolatörü), makine ile taşıyıcı yapı arasına konan elastik bir elemandır. Makine ile takoz birlikte bir kütle-yay sistemi oluşturur. Titreşimin yapıya ne kadar geçeceğini, makinenin çalışma frekansının bu sistemin doğal frekansına oranı belirler:

- Oran 1'e yaklaşırsa rezonans oluşur ve titreşim azalmak yerine büyür.
- Oran yaklaşık 1,4'ü (√2) aştığında iletilen titreşim azalmaya başlar.
- Uygulamada genellikle 3 ve üzeri bir oran hedeflenir.

Bu yüzden takoz seçimi makine ağırlığı ve devrine göre hesaplanır, tahminle yapılmaz.

## Doğal frekans nedir? {#dogal-frekans}

Bir sistemin serbest bırakıldığında kendiliğinden salındığı frekanstır. Çelik yayda doğal frekans, yayın yük altında ne kadar çöktüğüyle (statik sehim) doğrudan ilişkilidir: sehim arttıkça doğal frekans düşer. Yaklaşık 25 mm sehim yapan bir çelik yay sisteminin düşey doğal frekansı 3 Hz dolayındadır.

Düşük devirli makineler bu nedenle daha zordur. Çalışma frekansı düştükçe, aynı oranı sağlamak için daha büyük sehim gerekir. Gereğinden sert bir izolatör az çöker ve beklenen ayrışmayı sağlamaz.

## Elastomerik takoz ile yaylı takoz arasındaki fark nedir? {#elastomerik-yayli-takoz-farki}

Elastomerik (kauçuk benzeri) takozlar küçük ve ekonomiktir; genellikle orta ve yüksek frekanslı titreşim için uygundur. Sağladıkları sehim sınırlıdır, davranışları sıcaklık ve yaşlanmayla değişebilir.

Yaylı takozlar büyük sehim sağlar. Düşük doğal frekans gerektiğinde, özellikle düşük devirli ve ağır ekipmanda kullanılır. Çelik yaylar yüksek frekanslı sesi iletebildiği için yayın altına genellikle elastomer ped eklenir. İki ürün birbirinin iyisi ya da kötüsü değildir; uygun oldukları iş farklıdır.

## Atalet kaidesi ne işe yarar? {#atalet-kaidesi-ne-ise-yarar}

Atalet kaidesi, makinenin altına eklenen ve onunla birlikte izolatörlerin üzerinde duran ağır bir tabandır. İzolatörler yeni yüke göre aynı statik sehimi verecek şekilde seçildiğinde doğal frekans değişmez; yani kaidenin asıl görevi doğal frekansı düşürmek değildir. Asıl katkıları şunlardır:

- Makinenin kendi salınım genliğini azaltır.
- Ağırlık merkezini aşağı çeker ve sistemi kararlı kılar.
- Yükü izolatörlere daha dengeli dağıtır.
- Pompa ile motorun ortak, rijit bir taban üzerinde hizada kalmasına yardımcı olur.

Hafif ve dengeli bir ekipmanda gerekmeyebilir. Gerekli olup olmadığına ekipman verisiyle karar verilir.

## Seçimde hangi verilere bakılır? {#secimde-hangi-verilere-bakilir}

1. Çalışma ağırlığı (içindeki su ve yağ dahil) ve ağırlığın mesnetlere dağılımı
2. En düşük ve en yüksek çalışma devri; frekans konvertörü varsa tüm aralık
3. Kalkış ve duruştaki geçici hareket; gerekirse hareket sınırlayıcı
4. Ekipmanın oturduğu döşemenin rijitliği. Esnek bir döşeme izolatörün etkisini azaltır
5. Boru, kanal ve kablo bağlantılarının esnekliği
6. Deprem ve rüzgâr gibi yatay yükler için gerekli tutucular
7. Nem, yağ ve dış ortam koşulları

## Montajda sık görülen sorunlar {#montajda-sik-gorulen-sorunlar}

- İzolatörün yanında kalan harç, somun ya da moloz parçasının kaideyi döşemeye rijit bağlaması
- Bütün köşelerde aynı izolatörün kullanılması ve kaidenin eğik oturması
- İzolatöre alınan makinenin boru bağlantılarının sert bırakılması

Bu noktalar [ses köprüsünün](/bilgi-merkezi/ses-koprusu-dolayli-ses-iletimi/) mekanik karşılığıdır. Kaide ve izolatör işlerini nasıl ele aldığımızı [Mekanik ve Endüstriyel Akustik](/mekanik-endustriyel/) sayfasında anlatıyoruz.`,
  },
  en: {
    title: 'Why does the choice of machine base and spring isolator matter?',
    excerpt:
      'A badly chosen mount can amplify vibration instead of reducing it. What decides is the relation between weight, speed and natural frequency.',
    seo: {
      title: 'Choosing a machine base and spring isolators',
      description:
        'How anti-vibration mounts and spring isolators work, why natural frequency decides, when an inertia base is needed, and the data used for selection.',
    },
    category: ARTICLE_CATEGORIES.mechanical.en,
    tags: ['mount', 'spring isolator', 'inertia base', 'natural frequency'],
    body: `## How does an anti-vibration mount work? {#takoz-nasil-calisir}

An anti-vibration mount (vibration isolator) is an elastic element placed between a machine and the supporting structure. Machine and mount together form a mass-spring system. How much vibration reaches the structure depends on the ratio of the machine's operating frequency to the natural frequency of this system (operating ÷ natural):

- As the ratio approaches 1, resonance occurs and the vibration grows instead of decreasing.
- Above about 1.4 (√2) the transmitted vibration starts to decrease.
- In practice a ratio of 3 or more is usually targeted.

That is why mounts are selected by calculation from weight and speed, not by guesswork.

## What is natural frequency? {#dogal-frekans}

It is the frequency at which a system oscillates by itself when released. For a steel spring it is directly related to how far the spring compresses under load (static deflection): more deflection means a lower natural frequency. A steel spring system with about 25 mm of deflection has a vertical natural frequency of around 3 Hz.

This is why slow machines are harder. The lower the operating frequency, the more deflection is needed for the same ratio. An isolator that is too stiff compresses little and does not give the expected separation.

## What is the difference between elastomeric and spring mounts? {#elastomerik-yayli-takoz-farki}

Elastomeric (rubber-like) mounts are small and economical and generally suit medium- and high-frequency vibration. Their deflection is limited, and their behaviour can change with temperature and ageing.

Spring mounts provide large deflection. They are used when a low natural frequency is needed, especially for slow-running, heavy equipment. Because steel springs can transmit high-frequency sound, an elastomer pad is usually added under the spring. Neither product is better in itself; they suit different jobs.

## What does an inertia base do? {#atalet-kaidesi-ne-ise-yarar}

An inertia base is a heavy base under the machine that sits on the isolators together with it. When the isolators are selected for the new load with the same static deflection, the natural frequency stays the same; lowering it is not the main purpose of the base. Its real contributions are:

- It reduces the machine's own movement.
- It lowers the centre of gravity and makes the system stable.
- It spreads the load more evenly over the isolators.
- It helps keep pump and motor aligned on a common, stiff base.

Light, well-balanced equipment may not need one. The decision is made from the equipment data.

## Which data are used for the selection? {#secimde-hangi-verilere-bakilir}

1. Operating weight (including water and oil) and its distribution over the supports
2. Lowest and highest operating speed; the whole range if there is a variable-speed drive
3. Movement during start and stop, with limiters where needed
4. Stiffness of the floor under the equipment. A flexible floor reduces the effect of the isolator
5. Flexibility of the pipe, duct and cable connections
6. Restraints for horizontal loads such as earthquake and wind
7. Moisture, oil and outdoor conditions

## Common installation problems {#montajda-sik-gorulen-sorunlar}

- Mortar, a nut or debris beside the isolator that ties the base rigidly to the floor
- The same isolator at every corner, so the base sits at an angle
- Rigid pipe connections left on a machine that stands on isolators

These are the mechanical counterpart of a [sound bridge](/bilgi-merkezi/ses-koprusu-dolayli-ses-iletimi/). See the [Mechanical and Industrial Acoustics](/mekanik-endustriyel/) page for how we approach bases and isolators.`,
  },
};
