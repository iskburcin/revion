import { ARTICLE_CATEGORIES, PUBLISHED_AT, type Article } from './types';

export const soundBridge: Article = {
  slug: 'ses-koprusu-dolayli-ses-iletimi',
  doors: ['building', 'commercial'],
  publishedAt: PUBLISHED_AT,
  tr: {
    title: 'Ses köprüsü ve dolaylı ses iletimi nedir?',
    excerpt:
      'İyi bir duvar sistemi, tek bir sert bağlantı ya da açık kalan bir boşluk yüzünden beklenen sonucu vermeyebilir. Sesin dolandığı yollar.',
    seo: {
      title: 'Ses köprüsü ve dolaylı ses iletimi nedir?',
      description:
        'Ses köprüsü nasıl oluşur, dolaylı (yan yol) iletim nedir, kapı ve havalandırma neden zayıf halkadır? Yalıtımın sınırını belirleyen yollar.',
    },
    category: ARTICLE_CATEGORIES.building.tr,
    tags: ['ses köprüsü', 'dolaylı iletim', 'yan yol', 'sızdırmazlık'],
    body: `## Ses köprüsü nedir? {#ses-koprusu}

Yalıtım katmanını “atlayarak” sesin geçtiği sert bağlantıdır. Tipik örnekler:

- Yüzer şabın duvara ya da boruya değmesi
- Ayrık olması gereken iki katmanı birleştiren bir profil, vida ya da harç parçası
- Asma tavanın duvara sert sabitlenmesi
- Yalıtımsız boru geçişi

Küçük bir ses köprüsü bile yalıtımın etkisini ciddi biçimde azaltabilir. Kâğıt üzerinde doğru görünen bir sistemin sahada beklenen sonucu vermemesinin sık nedenlerinden biridir.

## Dolaylı ses iletimi nedir? {#dolayli-ses-iletimi-nedir}

İki oda arasında ses yalnızca ortak duvardan geçmez. Duvara bitişen döşeme, tavan, cephe ve iç duvarlar da titreşir ve sesi yan odaya taşır. Buna dolaylı iletim ya da yan yol iletimi denir.

Bunun iki sonucu vardır:

1. Ortak duvar ne kadar iyileştirilirse iyileştirilsin, toplam sonuç bir noktadan sonra yan yollarla sınırlanır.
2. Bir duvarın laboratuvar değeri, aynı duvarın binadaki performansı değildir. Laboratuvarda yan yollar bastırılır, sahada ise sonucun parçasıdır.

“Tek duvara yalıtım yeter mi?” sorusunun cevabı bu yüzden yapıya bağlıdır.

## Kapı, pencere ve havalandırma neden zayıf halkadır? {#kapi-pencere-havalandirma-zayif-halka}

Ses en kolay hava sızıntılarından geçer. Kapı altındaki boşluk, pencere çevresi, havalandırma kanalı ya da karşılıklı yerleştirilmiş priz kutuları gibi küçük açıklıklar bile yalıtımı belirgin biçimde düşürür. Bu nedenle sızdırmazlık, yalıtım kadar önemlidir.

Havalandırma kapatılarak çözülmez. Hava ihtiyacı korunur, kanala susturucu ya da dolambaçlı geçiş eklenir.

## İletim yolları nasıl aranır? {#iletim-yollari-nasil-aranir}

1. **Dinleme ve gözlem:** Ses hangi yüzeyde, hangi köşede belirginleşiyor?
2. **Yapı bilgisi:** Duvar tavana kadar çıkıyor mu, asma tavan boşluğu ortak mı, şaft nereden geçiyor?
3. **Ölçüm:** Gerektiğinde odalar arası ses farkı ve yüzey titreşimi ölçülerek yolların ağırlığı değerlendirilir.

Asma tavanın üstünde ya da yükseltilmiş döşemenin altında devam eden ortak boşluk, ofislerde sık karşılaşılan bir yoldur.

## Tasarımda alınan önlemler {#tasarimda-alinan-onlemler}

- Katmanlar arasında yalnızca elastik bağlantı kullanmak
- Kaplama duvarını mevcut duvardan bağımsız bir karkasla kurmak, çevresini elastik bant ve mastikle ayırmak
- Priz ve armatürleri karşılıklı değil, kaydırarak yerleştirmek
- Boru ve kanal geçişlerini esnek ve sızdırmaz kapatmak
- Yan yolların ağır bastığı yapıda komşu yüzeyleri de kapsama almak

Bu önlemler katmanlar kapanmadan önce kontrol edilir; kapandıktan sonra bir ses köprüsünü bulmak zor ve pahalıdır.

## İlgili konular {#ilgili-konular}

[Kütle-yay-kütle sistemi](/bilgi-merkezi/kutle-yay-kutle-sistemi/) ve [yüzer döşeme](/bilgi-merkezi/yuzer-doseme-nasil-calisir/) yazıları, köprülerin en çok etkilediği iki sistemi anlatır. İletim yollarının değerlendirilmesi [Yapı Akustiği ve Ses Yalıtımı](/yapi-akustigi/) hizmetimizin temel adımlarındandır.`,
  },
  en: {
    title: 'What are sound bridges and flanking transmission?',
    excerpt:
      'A good wall system may miss the expected result because of a single rigid connection or an open gap. The paths sound takes around it.',
    seo: {
      title: 'What are sound bridges and flanking transmission?',
      description:
        'How sound bridges arise, what flanking transmission is, and why doors and ventilation are weak links: the paths that set the limit of insulation.',
    },
    category: ARTICLE_CATEGORIES.building.en,
    tags: ['sound bridge', 'flanking transmission', 'airtightness'],
    body: `## What is a sound bridge? {#ses-koprusu}

It is a rigid connection through which sound “bypasses” the insulation layer. Typical examples:

- A floating screed touching the wall or a pipe
- A stud, screw or piece of mortar joining two layers that should be separate
- A suspended ceiling fixed rigidly to the wall
- An unisolated pipe penetration

Even a small sound bridge can seriously reduce the effect of the insulation. It is a common reason why a system that looks right on paper misses the expected result on site.

## What is flanking transmission? {#dolayli-ses-iletimi-nedir}

Sound does not pass between two rooms only through the shared wall. The floor, ceiling, façade and inner walls that meet it vibrate as well and carry sound to the next room. This is called flanking transmission.

It has two consequences:

1. However much the shared wall is improved, beyond a certain point the overall result is limited by the flanking paths.
2. The laboratory value of a wall is not its performance in the building. In the laboratory flanking paths are suppressed; on site they are part of the result.

That is why the answer to “is it enough to insulate one wall?” depends on the building.

## Why are doors, windows and ventilation the weak link? {#kapi-pencere-havalandirma-zayif-halka}

Sound passes most easily through air leaks. Even small openings, such as the gap under a door, around a window, a ventilation duct or socket boxes placed back to back, noticeably lower the insulation. That is why airtightness is as important as insulation.

Closing the ventilation is not the solution. The air supply is kept, and a silencer or a lined, indirect path is added to the duct.

## How are the paths found? {#iletim-yollari-nasil-aranir}

1. **Listening and observing:** at which surface or corner does the sound become clearer?
2. **Knowing the building:** does the wall reach the slab, is the ceiling void shared, where does the shaft run?
3. **Measuring:** where needed, the level difference between rooms and the vibration of surfaces are measured to weigh the paths.

A shared void above a suspended ceiling or below a raised floor is a common path in offices.

## Measures in the design {#tasarimda-alinan-onlemler}

- Only elastic connections between the layers
- A lining on a frame independent of the existing wall, separated at its perimeter with elastic strip and sealant
- Sockets and fittings offset, not back to back
- Flexible, airtight closing of pipe and duct penetrations
- Including the adjoining surfaces where flanking paths dominate

These are checked before the layers are closed; finding a sound bridge afterwards is difficult and expensive.

## Related topics {#ilgili-konular}

The articles on [mass-spring-mass](/bilgi-merkezi/kutle-yay-kutle-sistemi/) and [floating floors](/bilgi-merkezi/yuzer-doseme-nasil-calisir/) describe the two systems most affected by bridges. Assessing the transmission paths is a basic step of our [Building Acoustics and Sound Insulation](/yapi-akustigi/) service.`,
  },
};
