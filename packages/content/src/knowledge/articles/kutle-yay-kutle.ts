import { ARTICLE_CATEGORIES, PUBLISHED_AT, type Article } from './types';

export const massSpringMass: Article = {
  slug: 'kutle-yay-kutle-sistemi',
  doors: ['building', 'commercial'],
  publishedAt: PUBLISHED_AT,
  tr: {
    title: 'Kütle-yay-kütle sistemi hangi problemlerde kullanılır?',
    excerpt:
      'Duvarı kalınlaştırmak yerine iki kütleyi birbirinden ayırmak: konuşma, televizyon ve müzik sesinde kullanılan sistemin mantığı ve sınırları.',
    seo: {
      title: 'Kütle-yay-kütle sistemi nedir, nerede kullanılır?',
      description:
        'Kütle yasası, boşluk rezonansı, mineral yün ve çift kat alçıpan: kütle-yay-kütle duvar ve tavan sistemlerinin çalışma mantığı ve sınırları.',
    },
    category: ARTICLE_CATEGORIES.building.tr,
    tags: ['kütle-yay-kütle', 'kütle yasası', 'mineral yün', 'alçıpan'],
    body: `## Kütle-yay-kütle nedir? {#kutle-yay-kutle}

İki ağır katmanın arasında esnek bir “yay” görevi gören hava boşluğu ve/veya elastik katman bulunan sistemdir. Tek ve çok kalın bir duvar yerine, iki ince ama ağır katmanı ayrı tutmak daha iyi yalıtım sağlayabilir. Ses birinci katmanı titreştirir, aradaki yay bu hareketin ikinci katmana geçişini zayıflatır.

Bitişik duvardan gelen konuşma, televizyon ve müzik gibi havadan yayılan seslerde kullanılır. Aynı ilke asma tavanda ve yüzer döşemede de geçerlidir.

## Yalnızca kütle eklemek neden yetmez? {#kutle-yasasi}

Tek bir katmanda kütle arttıkça havadan gelen ses geçişi azalır. Buna kütle yasası denir. Basitleştirilmiş teoride kütle iki katına çıktığında yalıtım yaklaşık 6 dB artar; gerçek artış frekansa, malzemenin rijitliğine ve yapıya göre değişir. Benzer bir kazanç için kütleyi yeniden iki katına çıkarmak gerekir. Bu yol kısa sürede ağır, kalın ve taşıyıcı sistem için sorunlu hâle gelir. Kütleyi ayrıştırmayla birleştirmek bu yüzden tercih edilir.

## Rezonans sistemi nasıl sınırlar? {#rezonans-bosluk-rezonansi}

İki katman, aradaki boşlukla birlikte belli bir frekansta birlikte salınır (kütle-hava-kütle rezonansı). Bu frekansın çevresinde yalıtım düşer, belirgin biçimde üzerindeki frekanslarda ise çift katmanın avantajı ortaya çıkar. Boşluk derinliği ve katman kütlesi arttıkça rezonans frekansı düşer. Dar boşluklu ve hafif kaplamalı bir uygulama bu nedenle bas seslerde beklenen katkıyı vermeyebilir, hatta durumu bir miktar kötüleştirebilir.

## Boşluğa mineral yün koymak neden önemli? {#bosluga-mineral-yun}

Havayla dolu bir boşluk yay gibi çalışır ama içeride sesin yansıyıp rezonans yapmasına da neden olabilir. Mineral yün bu etkiyi sönümler. Boşluğu sıkıştırarak doldurmak gerekmez; aşırı sıkıştırılan ya da iki yüzeyi birbirine bastıran dolgu yayı sertleştirir.

## Alçıpanı çift kat yapmak yeterli mi? {#cift-kat-alcipan}

Kütle artar ve yalıtım iyileşebilir. Ama levha mevcut duvara profil ve vidayla sert bağlanmışsa, ek yerleri açık kalmışsa ya da boşluk çok darsa kazanç sınırlıdır. Aynı levhalar bağımsız bir karkas üzerinde, ek yerleri şaşırtmalı ve çevresi elastik mastikle kapatılmış olarak genellikle daha iyi sonuç verir. Ayrıntı için [ses köprüsü](/bilgi-merkezi/ses-koprusu-dolayli-ses-iletimi/) yazısına bakabilirsiniz.

## Bas sesler neden daha zor? {#dusuk-frekans-bas-sesler}

Kütle yasasına göre yalıtım düşük frekansta daha azdır ve çift katmanlı sistemlerin rezonansı da bu bölgeye düşer. Çözüm genellikle daha fazla kütle, daha derin boşluk ve yapıdan ayrıştırmadır. Yüksek seviyeli müzikte yalnızca bir duvarı değil, odanın tamamını yapıdan ayıran oda içinde oda (box-in-box) yaklaşımı değerlendirilir.

## Yapı tipi sonucu nasıl etkiler? {#yapi-tipi-sonucu-nasil-etkiler}

### Hafif çelik yapıda {#hafif-celik-ses-yalitimi}

Hafif çelik (LGSF) yapılarda duvar ve döşeme daha az kütleye sahiptir; düşük frekanslı sesler ve darbe sesi daha kolay geçer. Çok katlı kaplama, ayrıştırılmış profiller, mineral yün dolgu ve elastik bağlantılar birlikte kullanılır. Eklenen ağırlık taşıyıcı sistemle birlikte değerlendirilir.

### Gazbeton ve tuğla duvarda {#gazbeton-tugla-farki}

Gazbeton hafif olduğu için aynı kalınlıkta tuğla ya da betona göre havadan gelen ses yalıtımı genelde daha düşüktür. Derz ve ek yerlerinin iyi kapatılması çok önemlidir. Sonuç duvar kalınlığına, sıvaya ve kaplamaya bağlıdır.

### Duvarınızın türünü bilmiyorsanız

Duvara birkaç noktadan parmakla vurun. Tok ve kısa bir ses dolu duvarı, boş ve tınlayan bir ses hafif bölmeyi düşündürür. Bu yalnızca bir ön fikirdir; yapı tipi keşifte belirlenir.

## Sistemin çözmediği durumlar {#sistemin-cozmedigi-durumlar}

- Ses duvardan değil tavandan, şafttan ya da döşemeden dolanıyorsa tek duvara yapılan uygulama sınırlı kalır.
- Üst kattan gelen ayak sesi için duvar kaplaması tek başına çözüm değildir; bkz. [darbe sesi](/bilgi-merkezi/ust-kattan-gelen-darbe-sesi/).
- Oda içindeki yankı bir yutum konusudur.

Duvar ve tavan sistemlerini nasıl ele aldığımızı [Yapı Akustiği ve Ses Yalıtımı](/yapi-akustigi/) sayfasında bulabilirsiniz.`,
  },
  en: {
    title: 'Which problems is a mass-spring-mass system used for?',
    excerpt:
      'Separating two masses instead of thickening one wall: the logic and the limits of the system used against speech, television and music.',
    seo: {
      title: 'What is mass-spring-mass and where is it used?',
      description:
        'Mass law, cavity resonance, mineral wool and double plasterboard: how mass-spring-mass walls and ceilings work, and where their limits are.',
    },
    category: ARTICLE_CATEGORIES.building.en,
    tags: ['mass-spring-mass', 'mass law', 'mineral wool', 'plasterboard'],
    body: `## What is mass-spring-mass? {#kutle-yay-kutle}

It is a system with an air gap and/or elastic layer acting as a flexible “spring” between two heavy layers. Instead of a single, very thick wall, keeping two thin but heavy layers apart can give better insulation. Sound makes the first layer vibrate; the spring weakens the transfer of this motion to the second.

It is used for airborne sound such as speech, television and music through a party wall. The same principle applies to suspended ceilings and floating floors.

## Why is adding mass alone not enough? {#kutle-yasasi}

In a single layer, airborne sound transmission decreases as mass increases. This is the mass law. In simplified theory, doubling the mass increases insulation by about 6 dB; the real gain varies with frequency, the stiffness of the material and the building. A similar further gain requires doubling the mass again. This soon becomes heavy, thick and a problem for the structure. That is why mass is combined with decoupling.

## How does resonance limit the system? {#rezonans-bosluk-rezonansi}

The two layers, together with the gap, oscillate together at a certain frequency (mass-air-mass resonance). Around this frequency insulation drops; well above it the advantage of the double layer appears. As gap depth and layer mass increase, the resonance frequency falls. A lining with a narrow gap and light boards may therefore not give the expected benefit for bass, and may even make it slightly worse.

## Why does mineral wool in the cavity matter? {#bosluga-mineral-yun}

An air-filled cavity works like a spring, but sound can also reflect and resonate inside it. Mineral wool damps this effect. It does not need to be packed in: infill that is over-compressed or presses the two faces together stiffens the spring.

## Is a double layer of plasterboard enough? {#cift-kat-alcipan}

Mass increases and insulation may improve. But if the board is fixed rigidly to the existing wall with studs and screws, the joints are open, or the gap is very narrow, the gain is limited. The same boards usually perform better on an independent frame, with staggered joints and the perimeter closed with elastic sealant. See the article on [sound bridges](/bilgi-merkezi/ses-koprusu-dolayli-ses-iletimi/).

## Why is bass harder? {#dusuk-frekans-bas-sesler}

According to the mass law insulation is lower at low frequencies, and the resonance of double-layer systems falls in the same region. The solution is usually more mass, a deeper cavity and decoupling from the structure. For loud music a box-in-box approach, which separates the whole room rather than one wall, is considered.

## How does the building type affect the result? {#yapi-tipi-sonucu-nasil-etkiler}

### In light steel buildings {#hafif-celik-ses-yalitimi}

In light steel (LGSF) buildings, walls and floors have less mass; low-frequency and impact sound pass more easily. Multi-layer boarding, decoupled studs, mineral wool infill and elastic connections are used together. The added weight is assessed together with the structure.

### In AAC and brick walls {#gazbeton-tugla-farki}

Because autoclaved aerated concrete (AAC) is light, its airborne sound insulation is generally lower than brick or concrete of the same thickness. Sealing the joints well is very important. The result depends on wall thickness, plaster and finish.

### If you do not know your wall type

Knock on the wall at a few points. A dull, short sound suggests a solid wall; a hollow, ringing one suggests a light partition. This is only a first idea; the type is determined during the survey.

## What the system does not solve {#sistemin-cozmedigi-durumlar}

- If sound travels round through the ceiling, a shaft or the floor rather than the wall, work on one wall stays limited.
- A wall lining alone is not a solution for footsteps from above; see [impact sound](/bilgi-merkezi/ust-kattan-gelen-darbe-sesi/).
- Reverberation inside the room is a matter of absorption.

See the [Building Acoustics and Sound Insulation](/yapi-akustigi/) page for how we approach wall and ceiling systems.`,
  },
};
