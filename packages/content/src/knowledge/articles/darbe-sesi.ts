import { ARTICLE_CATEGORIES, PUBLISHED_AT, type Article } from './types';

export const impactSound: Article = {
  slug: 'ust-kattan-gelen-darbe-sesi',
  doors: ['building'],
  publishedAt: PUBLISHED_AT,
  tr: {
    title: 'Üst kattan gelen darbe sesi nasıl değerlendirilir?',
    excerpt:
      'Ayak sesi, sandalye çekilmesi, düşen eşya: darbe sesi havadan değil yapıdan gelir. Değerlendirme de çözüm de buna göre yapılır.',
    seo: {
      title: 'Üst kattan gelen darbe sesi nasıl değerlendirilir?',
      description:
        'Ayak sesi neden geçer, havadan gelen sesten farkı nedir, üst katta ve alt katta neler yapılabilir? Darbe sesinde adım adım değerlendirme.',
    },
    category: ARTICLE_CATEGORIES.building.tr,
    tags: ['darbe sesi', 'ayak sesi', 'üst kat', 'tavan'],
    body: `## Havadan gelen ses ile darbe sesi arasındaki fark nedir? {#havadan-ses-darbe-sesi-farki}

Havadan gelen ses (hava doğuşlu ses: konuşma, müzik, TV) havada yayılır ve duvarı ya da döşemeyi titreştirerek diğer tarafa geçer. Darbe sesi (ayak sesi, düşen cisim) ise doğrudan yapıya çarparak yapıyı titreştirir.

Çözümleri de farklıdır. Havadan gelen sesi çoğunlukla kütle, sızdırmazlık ve ayrık katmanlar azaltır. Darbe sesinde ise öncelik, darbenin yapıya geçişini sınırlayan elastik katmandır.

## Hangisini duyduğunuzu nasıl ayırt edersiniz? {#hangisini-duydugunuzu-nasil-ayirt-edersiniz}

- Televizyon ya da konuşma duyuyor, sözleri kısmen seçebiliyorsanız ses büyük olasılıkla havadan geliyordur.
- Tok vuruşlar, sürtme ve topuk sesi duyuyorsanız darbe sesidir.
- Ses belirli saatlerde ve kesintisiz bir uğultu olarak geliyorsa kaynak makine ya da tesisat olabilir.

İkisi birlikte de görülebilir. Emin olmamanız sorun değildir; ayrım yerinde incelemeyle yapılır.

## Ayak sesi neden geçer, nasıl azaltılır? {#ayak-sesi-nasil-azaltilir}

Ayak sesi yapıyı titreştirir, titreşim betonarme döşeme ve duvarlardan alt kata yayılır. İki müdahale noktası vardır.

### Üst katta, kaynağa yakın

En etkili yaklaşım genellikle darbeyi yapıya girmeden karşılamaktır: elastik katman üzerinde [yüzer döşeme](/bilgi-merkezi/yuzer-doseme-nasil-calisir/) ya da uygun bir kaplama altlığı. Halı gibi yumuşak kaplamalar da tıkırtı ve sandalye sesini azaltabilir; tok adım seslerinde etkileri daha sınırlıdır. Bu yol üst kat kullanıcısının onayını ve döşeme yüksekliğini gerektirir.

### Alt katta, tavanda

Üst kata erişim yoksa elastik askılı, boşluğu mineral yünle doldurulmuş, ağır levhalı bir tavan uygulanabilir. Bu tavan döşemeden doğrudan inen sesi azaltmaya yöneliktir. Titreşim duvarlardan da indiği için sonuç dolaylı iletimle sınırlanır; bazı yapılarda tavanla birlikte duvar kaplaması da değerlendirilir. Tavan bir miktar oda yüksekliği alır.

## Betonarme yapıda neden hâlâ ses duyulur? {#betonarme-ses-duyulur}

Betonarme kütle olarak yüksek olduğu için havadan gelen sesi iyi tutar. Ancak yapının rijitliği nedeniyle darbe ve titreşim sesi yapı boyunca kolayca yayılır. Ayrıca tesisat, priz kutuları ve kapı/pencere gibi zayıf noktalar sesi geçirir. “Bina beton, ses geçmemeli” beklentisi bu yüzden darbe sesinde karşılığını bulmaz.

## Değerlendirmede neye bakılır? {#degerlendirmede-neye-bakilir}

1. **Sesin türü ve zamanı:** Topuk sesi, düşen eşya, mobilya hareketi, saatler
2. **Yapı:** Döşeme tipi ve kalınlığı, üst kattaki kaplama, mevcut şap
3. **İletim yolu:** Yalnızca tavandan mı, duvarlardan da mı duyuluyor?
4. **Erişim:** Üst katta çalışma imkânı var mı?
5. **Alan:** Tavanda ya da döşemede kullanılabilecek yükseklik

Gerektiğinde standart darbe makinesiyle ölçüm yapılır ve sonuç L’nT,w göstergesiyle ifade edilir. Bu değer ne kadar düşükse durum o kadar iyidir.

## Beklenti nasıl kurulmalı? {#beklenti-nasil-kurulmali}

Ses tamamen kaybolmaz; amaç, darbelerin duyulma düzeyini ve rahatsız ediciliğini azaltmaktır. Tok ve düşük frekanslı topuk sesi, hafif tıkırtılara göre daha zor azaltılır. Bu yüzden hedef, yapı ve erişim koşulları anlaşıldıktan sonra belirlenir. Darbe sesi çalışmalarımız [Yapı Akustiği ve Ses Yalıtımı](/yapi-akustigi/) hizmetimizin parçasıdır.`,
  },
  en: {
    title: 'How is impact sound from the floor above assessed?',
    excerpt:
      'Footsteps, dragged chairs, dropped objects: impact sound comes through the structure, not the air. Assessment and solution both follow from this.',
    seo: {
      title: 'Assessing impact sound from the floor above',
      description:
        'Why footsteps carry, how they differ from airborne sound, and what can be done upstairs or in the ceiling below: a step-by-step assessment.',
    },
    category: ARTICLE_CATEGORIES.building.en,
    tags: ['impact sound', 'footsteps', 'floor above', 'ceiling'],
    body: `## What is the difference between airborne and impact sound? {#havadan-ses-darbe-sesi-farki}

Airborne sound (speech, music, TV) travels through the air and passes to the other side by making the wall or floor vibrate. Impact sound (footsteps, a dropped object) strikes the structure directly and makes it vibrate.

Their solutions differ too. Airborne sound is mostly reduced by mass, airtightness and decoupled layers. For impact sound the priority is an elastic layer that limits the impact's path into the structure.

## How can you tell which one you hear? {#hangisini-duydugunuzu-nasil-ayirt-edersiniz}

- If you hear a television or speech and can partly make out the words, the sound is probably airborne.
- Dull thuds, scraping and heel noise are impact sound.
- A steady hum at certain times may come from a machine or the building services.

Both can occur together. It is fine to be unsure; the distinction is made on site.

## Why do footsteps carry, and how can they be reduced? {#ayak-sesi-nasil-azaltilir}

Footsteps make the structure vibrate, and the vibration spreads through the concrete slab and walls to the floor below. There are two places to act.

### Upstairs, close to the source

The most effective approach is usually to catch the impact before it enters the structure: a [floating floor](/bilgi-merkezi/yuzer-doseme-nasil-calisir/) on an elastic layer or a suitable underlay. Soft finishes such as carpet can also reduce tapping and chair noise; they help less with dull footfall thuds. This needs the upstairs occupant's consent and some floor height.

### Downstairs, in the ceiling

Without access upstairs, a heavy boarded ceiling on elastic hangers, with mineral wool in the cavity, can be installed. It is meant to reduce the sound that comes straight down from the slab. Because vibration also runs down the walls, the result is limited by flanking transmission; in some buildings wall linings are considered together with the ceiling. The ceiling takes up some room height.

## Why can sound still be heard in a concrete building? {#betonarme-ses-duyulur}

Because reinforced concrete has high mass, it holds back airborne sound well. But because the structure is rigid, impact and vibration noise spread easily through it. Weak points such as services, socket boxes and doors/windows let sound through as well. This is why “the building is concrete, so it should be quiet” does not hold for impact sound.

## What does the assessment look at? {#degerlendirmede-neye-bakilir}

1. **Type and time of the sound:** heels, dropped objects, furniture, hours
2. **Structure:** slab type and thickness, the finish upstairs, any existing screed
3. **Path:** is it heard only from the ceiling, or from the walls too?
4. **Access:** can work be done upstairs?
5. **Space:** the height available in the ceiling or floor

Where needed, a measurement is made with a standard tapping machine and expressed as L’nT,w. The lower this value, the better.

## What should you expect? {#beklenti-nasil-kurulmali}

The sound does not disappear; the aim is to reduce how loud and how disturbing the impacts are. Dull, low-frequency heel thuds are harder to reduce than light tapping. That is why the target is set after the structure and the access are understood. Impact sound is part of our [Building Acoustics and Sound Insulation](/yapi-akustigi/) service.`,
  },
};
