import { ARTICLE_CATEGORIES, PUBLISHED_AT, type Article } from './types';

export const decibels: Article = {
  slug: 'db-dba-dbc-farklari',
  doors: ['commercial', 'mechanical'],
  publishedAt: PUBLISHED_AT,
  tr: {
    title: 'dB, dBA ve dBC arasındaki farklar',
    excerpt:
      'Aynı ses üç farklı sayıyla ifade edilebilir. Hangisinin kullanıldığını bilmeden iki değeri karşılaştırmak yanıltır.',
    seo: {
      title: 'dB, dBA ve dBC arasındaki farklar',
      description:
        'Desibel nedir, dBA ve dBC neyi gösterir, bas gürültüde neden iki değere birlikte bakılır? Ağırlıklandırma değerleri ve sık yapılan hatalar.',
    },
    category: ARTICLE_CATEGORIES.measurement.tr,
    tags: ['desibel', 'dBA', 'dBC', 'ses seviyesi'],
    body: `## Desibel (dB) nedir? 10 dB azalma ne demektir? {#desibel-nedir}

Desibel, ses seviyesini ölçen logaritmik bir birimdir. Bu yüzden sayılar düz toplanmaz:

- 3 dB'lik değişiklik ses enerjisinin yarısı ya da iki katı demektir ama kulakla zor fark edilir.
- 10 dB azalma, kabaca sesin yarı yükseklikte algılanması anlamına gelir.
- Aynı seviyede iki kaynak birlikte çalıştığında toplam iki katına değil, yaklaşık 3 dB yukarı çıkar.

## dBA ne gösterir? {#dba-ne-gosterir}

İnsan kulağı her frekansa eşit duyarlı değildir; düşük frekanslı sesleri daha zayıf duyar. A ağırlıklandırması ölçülen sese bu eğilime yakın bir düzeltme uygular. Çevresel gürültü ve iş yeri gürültüsü değerlendirmelerinin çoğu dBA ile ifade edilir.

## dBC ne gösterir? {#dbc-ne-gosterir}

C ağırlıklandırması düşük frekansları çok daha az kısar. Bu yüzden bas ağırlıklı müzik, jeneratör ya da büyük fan gibi kaynaklarda sesin gerçek enerjisine daha yakın bir resim verir. İş yeri gürültüsünde tepe değerlerin değerlendirilmesinde de C ağırlıklandırması kullanılır.

## Ağırlıklandırma ne kadar fark yaratır? {#agirliklandirma-ne-kadar-fark-yaratir}

Aşağıdaki değerler IEC 61672-1 standardındaki ağırlıklandırma eğrilerinden alınmıştır ve ölçülen seviyeye uygulanan düzeltmeyi gösterir.

| Frekans | A düzeltmesi | C düzeltmesi |
|---|---|---|
| 63 Hz | −26,2 dB | −0,8 dB |
| 125 Hz | −16,1 dB | −0,2 dB |
| 250 Hz | −8,6 dB | 0 dB |
| 500 Hz | −3,2 dB | 0 dB |
| 1.000 Hz | 0 dB | 0 dB |
| 4.000 Hz | +1,0 dB | −0,8 dB |

63 Hz'deki bir uğultu dBA ile ölçüldüğünde, ağırlıksız değerinden yaklaşık 26 dB düşük görünür. dBA değeri düşük çıkan bir mekânda bas uğultunun rahatsız etmesi bu yüzden mümkündür.

## Hangisine ne zaman bakılır? {#hangisine-ne-zaman-bakilir}

- **dBA:** Genel gürültü düzeyi ve mevzuat değerlendirmelerinin çoğu
- **dBC:** Bas içeriği yüksek kaynaklar; dBA ile birlikte okunur
- **Frekans bandı (oktav ya da 1/3 oktav):** Çözüm tasarımı

dBC ile dBA arasındaki fark büyüdükçe sesin düşük frekans payının yüksek olduğu anlaşılır. Ancak yalıtım ya da susturucu tasarımı tek sayıyla yapılmaz; hangi frekansta ne kadar enerji olduğu bilinmelidir.

## Sık yapılan hatalar {#sik-yapilan-hatalar}

- Farklı uzaklıkta ya da farklı ağırlıklandırmayla ölçülen iki değeri karşılaştırmak
- Anlık en yüksek değer ile ortalama (eşdeğer) seviyeyi karıştırmak
- Bir malzemenin “dB” değerini, odada duyulacak azalma sanmak
- Telefon uygulamasının gösterdiği değeri ölçüm sonucu saymak. Uygulamalar kabaca karşılaştırma yapmaya yarar; kalibre cihazın yerini tutmaz

Yalıtım göstergeleri (Rw, DnT,w, L’nT,w) ayrı bir konudur; [ölçüm süreci](/bilgi-merkezi/akredite-akustik-olcum-sureci/) yazısında açıkladık.

## Uygulamada ne işe yarar? {#uygulamada-ne-ise-yarar}

Kafe, stüdyo ve etkinlik mekânlarında bas içeriğini, tesislerde ise makine ve fan gürültüsünün frekans dağılımını bilmek doğru sistemin ön koşuludur. İlgili hizmetler: [Ticari ve Özel Mekân Akustiği](/ticari-ozel-mekan/) ve [Mekanik ve Endüstriyel Akustik](/mekanik-endustriyel/).`,
  },
  en: {
    title: 'The differences between dB, dBA and dBC',
    excerpt:
      'The same sound can be expressed as three different numbers. Comparing two values without knowing which one was used is misleading.',
    seo: {
      title: 'The differences between dB, dBA and dBC',
      description:
        'What a decibel is, what dBA and dBC show, and why both are read together for bass noise. Weighting values and common mistakes.',
    },
    category: ARTICLE_CATEGORIES.measurement.en,
    tags: ['decibel', 'dBA', 'dBC', 'sound level'],
    body: `## What is a decibel (dB)? What does a 10 dB reduction mean? {#desibel-nedir}

The decibel is a logarithmic unit that measures sound level. So the numbers do not simply add up:

- A 3 dB change means half or double the sound energy, yet it is hard to notice by ear.
- A 10 dB reduction roughly means the sound is perceived as half as loud.
- When two sources of equal level run together, the total does not double; it rises by about 3 dB.

## What does dBA show? {#dba-ne-gosterir}

The human ear is not equally sensitive to all frequencies; it hears low frequencies more weakly. A-weighting applies a correction close to this tendency. Most environmental and workplace noise assessments are expressed in dBA.

## What does dBC show? {#dbc-ne-gosterir}

C-weighting reduces low frequencies far less. For bass-heavy music, a generator or a large fan it therefore gives a picture closer to the real energy of the sound. C-weighting is also used to assess peak values in workplace noise.

## How much difference does the weighting make? {#agirliklandirma-ne-kadar-fark-yaratir}

The values below come from the weighting curves in the IEC 61672-1 standard and show the correction applied to the measured level.

| Frequency | A correction | C correction |
|---|---|---|
| 63 Hz | −26.2 dB | −0.8 dB |
| 125 Hz | −16.1 dB | −0.2 dB |
| 250 Hz | −8.6 dB | 0 dB |
| 500 Hz | −3.2 dB | 0 dB |
| 1,000 Hz | 0 dB | 0 dB |
| 4,000 Hz | +1.0 dB | −0.8 dB |

A 63 Hz hum measured in dBA appears about 26 dB lower than its unweighted value. That is how a bass hum can disturb in a room with a low dBA reading.

## Which one is used when? {#hangisine-ne-zaman-bakilir}

- **dBA:** general noise level and most regulatory assessments
- **dBC:** sources with a lot of bass; read together with dBA
- **Frequency bands (octave or 1/3 octave):** designing the solution

The larger the gap between dBC and dBA, the higher the low-frequency share of the sound. But insulation or silencers are not designed from a single number; you need to know how much energy there is at which frequency.

## Common mistakes {#sik-yapilan-hatalar}

- Comparing two values taken at different distances or with different weighting
- Confusing the momentary maximum with the average (equivalent) level
- Taking the “dB” value of a material as the reduction you will hear in the room
- Treating a phone app reading as a measurement result. Apps help with rough comparison; they do not replace a calibrated instrument

Insulation indicators (Rw, DnT,w, L’nT,w) are a separate topic, explained in the article on the [measurement process](/bilgi-merkezi/akredite-akustik-olcum-sureci/).

## Why does it matter in practice? {#uygulamada-ne-ise-yarar}

Knowing the bass content in cafés, studios and event spaces, and the frequency content of machine and fan noise in plants, is a precondition for the right system. Related services: [Commercial and Special Space Acoustics](/ticari-ozel-mekan/) and [Mechanical and Industrial Acoustics](/mekanik-endustriyel/).`,
  },
};
