import { ARTICLE_CATEGORIES, PUBLISHED_AT, type Article } from './types';

export const measurement: Article = {
  slug: 'akredite-akustik-olcum-sureci',
  doors: ['building', 'mechanical', 'commercial'],
  publishedAt: PUBLISHED_AT,
  tr: {
    title: 'Akredite akustik ölçüm süreci ve performans değerlendirmesi',
    excerpt:
      'Ön inceleme ölçümü ile akredite ölçüm aynı şey değildir. Hangisi ne zaman gerekir, sonuç nasıl okunur, hedef nasıl belirlenir?',
    seo: {
      title: 'Akredite akustik ölçüm ve performans değerlendirmesi',
      description:
        'Ses ölçümü nasıl yapılır, akredite ölçüm ne zaman gerekir, Rw, DnT,w ve L’nT,w ne anlatır? Ölçüm süreci ve hedef belirleme yaklaşımı.',
    },
    category: ARTICLE_CATEGORIES.measurement.tr,
    tags: ['akredite ölçüm', 'Rw', 'DnT,w', 'yönetmelik'],
    body: `## İki tür ölçüm vardır {#iki-tur-olcum-vardir}

- **Ön inceleme ölçümü:** Sorunu anlamak, iletim yolunu bulmak ve çözüm seçeneklerini karşılaştırmak için yapılır. Resmî belge değildir.
- **Akredite ölçüm:** Yeterliliği belgelenmiş bir laboratuvarın, belirli bir standarda göre yaptığı ve raporladığı ölçümdür.

İkisi birbirinin yerine kullanılmaz. ZARF Akustik akredite bir ölçüm kuruluşu değildir. Akredite ölçüm gereken projelerde ölçümü, ilgili kapsamda akredite bir kuruluşla birlikte planlarız.

## Akredite ölçüm ne zaman gerekir? {#akredite-olcum}

Akredite ölçüm, ölçümü yapan laboratuvarın yeterliliğinin bağımsız bir kuruluşça belgelendiği ölçümdür. Türkiye’de akreditasyonu TÜRKAK verir; deney ve ölçüm laboratuvarları için temel standart TS EN ISO/IEC 17025’tir.

Hukuki uyuşmazlık, yönetmelik ya da şartname gereği resmî belge gereken durumlarda istenir. Akreditasyon kapsamı laboratuvara göre değişir. Bu yüzden raporu kabul edecek kurumun istediği ölçüm türü ile laboratuvarın kapsamı önceden karşılaştırılmalıdır.

## Ses ölçümü nasıl yapılır? {#ses-olcumu-nasil-yapilir}

1. **Havadan gelen ses:** Bir odada hoparlörle kontrollü bir test sesi çalınır, hem bu odada hem bitişik odada seviye ölçülür. Sahadaki yöntem TS EN ISO 16283-1’de tanımlıdır.
2. **Darbe sesi:** Standart bir darbe makinesi üst katta çalıştırılır, alt katta ses seviyesi ölçülür. Yöntem TS EN ISO 16283-2’dedir.
3. **Düzeltme:** Alıcı odanın yankı süresi ve arka plan gürültüsü ölçülür, sonuç buna göre düzeltilir.
4. **Tek sayıya çevirme:** Frekans bantlarındaki sonuçlar TS EN ISO 717-1 ve 717-2’ye göre tek sayılı göstergeye dönüştürülür.

Makine ve tesisat kaynaklı seste ise ekipmanın çalışma durumu, arka plan gürültüsü ve gerekiyorsa titreşim ölçümü kayda geçirilir.

## Ölçümde hangi cihazlar kullanılır? {#olcum-cihazlari}

Bina akustiği ölçümlerinde IEC 61672-1’e göre 1. sınıf ses seviye ölçer kullanılır. Bu sınıfın doğruluk ve frekans aralığı toleransları daha sıkıdır. Cihaz ölçümden önce ve sonra kalibratörle kontrol edilir; periyodik kalibrasyonu güncel olmalıdır.

## Rw, DnT,w ve L’nT,w ne anlatır? {#rw-dntw-lntw-gostergeler}

| Gösterge | Neyi ifade eder | İstenen değer |
|---|---|---|
| Rw | Yapı elemanının laboratuvarda ölçülen havadan ses yalıtımı | Yüksek |
| DnT,w | Sahada iki oda arasında ölçülen havadan ses yalıtımı | Yüksek |
| L’nT,w | Sahada üst kattan alt kata ölçülen darbe sesi seviyesi | Düşük |

Laboratuvar ve saha değerleri birbirinin yerine kullanılamaz, çünkü sahada [yan yollardan](/bilgi-merkezi/ses-koprusu-dolayli-ses-iletimi/) geçen ses sonucu etkiler. Bir ürün kataloğundaki Rw değeri, odanızda elde edilecek sonuç değildir.

## Binalarda ses yalıtımı için yönetmelik var mı? {#ses-yalitimi-yonetmeligi}

Evet. Türkiye’de ilgili düzenleme “Binaların Gürültüye Karşı Korunması Hakkında Yönetmelik”tir (Çevre, Şehircilik ve İklim Değişikliği Bakanlığı). Bina işlevine göre bölme elemanlarında en düşük havadan ses yalıtımını, döşemelerde en yüksek darbe sesi seviyesini belirler. Yeni yapılacak binalarda en az C akustik performans sınıfı istenir. Güncel metin ve sınır değerleri Mevzuat Bilgi Sistemi’nde (mevzuat.gov.tr) yayımlanır; projede yürürlükteki metin esas alınmalıdır.

## Performans hedefi nasıl belirlenir? {#performans-hedefi-nasil-belirlenir}

Başlangıç koşulları anlaşılmadan kesin performans hedefi vermeyiz. İzlenen sıra şöyledir:

1. Mevcut durumun ve iletim yollarının anlaşılması
2. Kullanım amacı, mevzuat ve bütçeyle uyumlu bir hedef aralığının tartışılması
3. Sistemin tasarlanması ve hedefin, ölçüm koşullarıyla birlikte yazılı hâle getirilmesi
4. Uygulama sırasında kritik detayların kontrolü
5. İşin kapsamına uygun son kontrol ya da ölçüm

Ölçümün öncesi ve sonrası karşılaştırılacaksa aynı odalar, aynı noktalar ve aynı yöntem kullanılmalıdır. Performans ölçütü, ölçüm koşulu ve sorumluluk sınırı sözleşmede açıkça tanımlanır.

Hangi ölçümün gerektiği projeye bağlıdır. [Yapı akustiği](/yapi-akustigi/), [mekanik ve endüstriyel](/mekanik-endustriyel/) ya da [ticari ve özel mekân](/ticari-ozel-mekan/) projenizi ön değerlendirmeye gönderebilirsiniz.`,
  },
  en: {
    title: 'Accredited acoustic measurement and performance assessment',
    excerpt:
      'A preliminary check and an accredited measurement are not the same. When is each needed, how is the result read, and how is a target set?',
    seo: {
      title: 'Accredited acoustic measurement and assessment',
      description:
        'How sound is measured, when an accredited measurement is needed, and what Rw, DnT,w and L’nT,w mean: the process and how targets are set.',
    },
    category: ARTICLE_CATEGORIES.measurement.en,
    tags: ['accredited measurement', 'Rw', 'DnT,w', 'regulation'],
    body: `## There are two kinds of measurement {#iki-tur-olcum-vardir}

- **Preliminary check:** made to understand the problem, find the transmission path and compare options. It is not an official document.
- **Accredited measurement:** carried out and reported to a specific standard by a laboratory whose competence is certified.

One does not replace the other. ZARF Akustik is not an accredited measurement body. Where a project needs an accredited measurement, we plan it together with a body accredited for that scope.

## When is an accredited measurement needed? {#akredite-olcum}

An accredited measurement is one where the competence of the laboratory performing it is certified by an independent body. In Türkiye, accreditation is granted by TÜRKAK; the basic standard for testing and measurement laboratories is TS EN ISO/IEC 17025.

It is required when an official document is needed because of a legal dispute, a regulation or a specification. The accredited scope differs between laboratories. So the type of measurement the receiving authority asks for should be compared with the laboratory's scope beforehand.

## How is sound measured? {#ses-olcumu-nasil-yapilir}

1. **Airborne sound:** a controlled test sound is played through a loudspeaker in one room, and the level is measured both there and in the adjacent room. The field method is defined in TS EN ISO 16283-1.
2. **Impact sound:** a standard tapping machine runs on the floor above and the level is measured below. The method is in TS EN ISO 16283-2.
3. **Correction:** the reverberation time and background noise of the receiving room are measured and the result is corrected.
4. **Single number:** the results in frequency bands are converted into a single-number indicator according to TS EN ISO 717-1 and 717-2.

For machine and services noise, the operating state of the equipment, the background noise and, where needed, vibration are recorded.

## What instruments are used? {#olcum-cihazlari}

Building acoustics measurements use a class 1 sound level meter according to IEC 61672-1. This class has tighter tolerances for accuracy and frequency range. The instrument is checked with a calibrator before and after the measurement, and its periodic calibration must be up to date.

## What do Rw, DnT,w and L’nT,w mean? {#rw-dntw-lntw-gostergeler}

| Indicator | What it expresses | Better when |
|---|---|---|
| Rw | Airborne sound insulation of a building element measured in the laboratory | Higher |
| DnT,w | Airborne sound insulation measured on site between two rooms | Higher |
| L’nT,w | Impact sound level measured on site from the floor above to the floor below | Lower |

Laboratory and field values are not interchangeable, because on site sound also travels through [flanking paths](/bilgi-merkezi/ses-koprusu-dolayli-ses-iletimi/). The Rw value in a product catalogue is not the result you will get in your room.

## Is there a regulation on sound insulation in buildings? {#ses-yalitimi-yonetmeligi}

Yes. In Türkiye, the relevant rule is the “Regulation on the Protection of Buildings against Noise” (Ministry of Environment, Urbanisation and Climate Change). Depending on building use, it sets the minimum airborne sound insulation of separating elements and the maximum impact sound level of floors. New buildings are required to achieve at least acoustic performance class C. The current text and limit values are published in the Legislation Information System (mevzuat.gov.tr); the text in force should be used for the project.

## How is a performance target set? {#performans-hedefi-nasil-belirlenir}

We do not give a definite performance target before the starting conditions are understood. The order is:

1. Understanding the existing situation and the transmission paths
2. Discussing a target range that fits the use, the regulations and the budget
3. Designing the system and writing down the target together with the measurement conditions
4. Checking the critical details during installation
5. A final check or measurement that suits the scope

If before and after are to be compared, the same rooms, points and method must be used. The performance criterion, the measurement conditions and the limits of responsibility are defined clearly in the contract.

Which measurement is needed depends on the project. You can send us your [building acoustics](/yapi-akustigi/), [mechanical and industrial](/mekanik-endustriyel/) or [commercial and special space](/ticari-ozel-mekan/) project for a preliminary assessment.`,
  },
};
