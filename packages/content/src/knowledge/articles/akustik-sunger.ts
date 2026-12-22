import { ARTICLE_CATEGORIES, PUBLISHED_AT, type Article } from './types';

export const acousticFoam: Article = {
  slug: 'akustik-sunger-ses-yalitimi-farki',
  doors: ['commercial', 'building'],
  publishedAt: PUBLISHED_AT,
  tr: {
    title: 'Akustik sünger ile ses yalıtımı arasındaki fark nedir?',
    excerpt:
      'Akustik sünger odanın içindeki yankıyı kontrol eder. Komşudan gelen ses ise başka bir sorundur ve başka bir sistem ister.',
    seo: {
      title: 'Akustik sünger ile ses yalıtımı arasındaki fark',
      description:
        'Akustik sünger yankıyı azaltır, komşu sesine karşı yalıtım sistemi değildir. Ses emilimi ile ses yalıtımının farkı ve doğru kullanım yerleri.',
    },
    category: ARTICLE_CATEGORIES.building.tr,
    tags: ['akustik sünger', 'ses emilimi', 'yankı', 'ses yalıtımı'],
    body: `## Ses yalıtımı ile ses emilimi aynı şey mi? {#ses-yalitimi-ses-emilimi-farki}

Hayır. İkisi farklı sorulara cevap verir:

- **Ses yalıtımı**, sesin bir mekândan başka bir mekâna geçişini azaltmayı hedefler. Bunun için ağır, sızdırmaz ve gerektiğinde ayrık yapılar kullanılır.
- **Ses emilimi (yutum)**, oda içindeki yankıyı azaltır. Genellikle gözenekli, yumuşak malzemelerle yapılır.

Akustik sünger ikinci gruptadır. Ses dalgası süngerin gözeneklerine girer, enerjisinin bir kısmı ısıya dönüşür ve odaya geri yansıyan ses azalır.

## Sünger komşu sesinde neden yetersiz kalır? {#sunger-komsu-sesinde-neden-yetersiz-kalir}

Havadan gelen sesi tutmanın temel koşulu kütle ve sızdırmazlıktır. Sünger hafif ve hava geçirgendir. Duvara yapıştırıldığında duvarın kütlesini anlamlı ölçüde değiştirmez, duvarı komşu taraftan ayırmaz.

Sünger oda içindeki toplam ses düzeyini bir miktar düşürebilir, konuşmayı netleştirebilir. Ancak tek başına, komşu daireden gelen konuşma ya da müziğe karşı bir yalıtım sistemi olarak düşünülmemelidir. Yumurta kolisi için de durum aynıdır.

## Yankı süresi nedir? {#yanki-suresi}

Yankı süresi (çınlama ya da reverberasyon süresi), ses kesildikten sonra oda içindeki ses seviyesinin 60 dB düşmesi için geçen süredir. Sert yüzeylerin çok olduğu odada uzun, emici yüzeylerin çok olduğu odada kısadır. Uygun değer mekânın hacmine ve kullanımına bağlıdır: toplantı odası, restoran ve kayıt stüdyosu farklı süreler ister.

Yalıtım ölçümünde de önemlidir. Alıcı odadaki ses seviyesi odanın yankısına göre değiştiği için sonuç yankı süresine göre düzeltilir.

## Akustik sünger ve paneller nerede doğru seçimdir? {#akustik-sunger-ve-paneller-nerede-dogru-secimdir}

- Toplantı odası, ofis ve sınıflarda konuşma anlaşılırlığını artırmak
- Restoran ve kafelerde uğultuyu azaltmak
- Stüdyo ve ev sinemasında ilk yansımaları kontrol etmek

Burada da kalınlık belirleyicidir. İnce sünger yüksek frekansları yutar, bas seslerde etkisi zayıftır. Yalnızca ince sünger kaplanan bir oda tiz sesleri kaybeder ama bas uğultusu sürer. Dengeli sonuç için farklı kalınlıkta yutucular, bas kontrolü ve gerektiğinde dağıtıcı yüzeyler birlikte tasarlanır.

Malzemenin yangına tepki sınıfı, özellikle halka açık mekânlarda, seçimin zorunlu bir parçasıdır.

## Komşu sesi için ne gerekir? {#komsu-sesi-icin-ne-gerekir}

Önce sesin yolu bulunur: duvar, tavan, döşeme, kapı ya da tesisat boşluğu. Ardından yola uygun sistem tasarlanır. Bitişik duvardan gelen konuşmada bu çoğunlukla [kütle-yay-kütle](/bilgi-merkezi/kutle-yay-kutle-sistemi/) mantığıyla çalışan bağımsız bir kaplama duvarıdır. Mineral yün bu sistemin içinde de yer alır, ama boşluğu dolduran bir bileşen olarak; tek başına değil.

## Kısa karşılaştırma {#kisa-karsilastirma}

| Konu | Ses emilimi | Ses yalıtımı |
|---|---|---|
| Amaç | Oda içindeki yankıyı azaltmak | Odalar arası geçişi azaltmak |
| Tipik malzeme | Sünger, mineral yün panel, kumaş kaplı yutucu | Ağır levha, ayrık karkas, dolgu ve sızdırmazlık |
| Tek başına komşu sesinde | Belirgin etki beklenmez | Doğru yola uygulandığında azalma sağlayabilir |

Hacim akustiği ve oda içinde oda (box-in-box) sistemleri için [Ticari ve Özel Mekân Akustiği](/ticari-ozel-mekan/), komşu sesi için [Yapı Akustiği ve Ses Yalıtımı](/yapi-akustigi/) sayfasından devam edebilirsiniz.`,
  },
  en: {
    title: 'What is the difference between acoustic foam and sound insulation?',
    excerpt:
      'Acoustic foam controls the reverberation inside a room. Sound from the neighbours is a different problem and needs a different system.',
    seo: {
      title: 'Acoustic foam versus sound insulation',
      description:
        'Acoustic foam reduces reverberation; it is not an insulation system against neighbours. How absorption and insulation differ and where each one fits.',
    },
    category: ARTICLE_CATEGORIES.building.en,
    tags: ['acoustic foam', 'sound absorption', 'reverberation', 'sound insulation'],
    body: `## Are sound insulation and sound absorption the same thing? {#ses-yalitimi-ses-emilimi-farki}

No. They answer different questions:

- **Sound insulation** aims to reduce sound passing from one room to another. It uses heavy, airtight and, where needed, decoupled constructions.
- **Sound absorption** reduces reverberation inside a room. It is usually done with porous, soft materials.

Acoustic foam belongs to the second group. The sound wave enters the pores of the foam, part of its energy turns into heat, and less sound is reflected back into the room.

## Why is foam not enough against neighbour noise? {#sunger-komsu-sesinde-neden-yetersiz-kalir}

Holding back airborne sound depends mainly on mass and airtightness. Foam is light and lets air through. Glued to a wall, it does not change the mass of the wall in any meaningful way, nor does it separate the wall from the neighbour's side.

Foam can slightly lower the overall sound level in the room and make speech clearer. On its own, however, it should not be seen as an insulation system against speech or music from next door. The same goes for egg cartons.

## What is reverberation time? {#yanki-suresi}

Reverberation time is the time it takes for the sound level in a room to drop by 60 dB after the sound stops. It is long in a room with many hard surfaces and short in one with many absorbent surfaces. The right value depends on the volume and use: a meeting room, a restaurant and a recording studio need different times.

It matters in insulation measurements too. Because the level in the receiving room changes with its reverberation, the result is corrected for reverberation time.

## Where are foam and panels the right choice? {#akustik-sunger-ve-paneller-nerede-dogru-secimdir}

- Making speech clearer in meeting rooms, offices and classrooms
- Reducing the din in restaurants and cafés
- Controlling early reflections in studios and home cinemas

Thickness decides here as well. Thin foam absorbs high frequencies and does little for bass. A room lined only with thin foam loses its treble while the bass boom stays. A balanced result combines absorbers of different depth, bass control and, where needed, diffusing surfaces.

The material's reaction-to-fire class is a mandatory part of the choice, especially in public spaces.

## What does neighbour noise need? {#komsu-sesi-icin-ne-gerekir}

First the path is found: wall, ceiling, floor, door or service shaft. Then a system is designed for that path. For speech through a party wall this is usually an independent lining that works on the [mass-spring-mass](/bilgi-merkezi/kutle-yay-kutle-sistemi/) principle. Mineral wool is part of that system too, but as the cavity infill, not on its own.

## Short comparison {#kisa-karsilastirma}

| Topic | Sound absorption | Sound insulation |
|---|---|---|
| Purpose | Reduce reverberation in the room | Reduce transmission between rooms |
| Typical materials | Foam, mineral wool panels, fabric-covered absorbers | Heavy boards, decoupled frame, infill and sealing |
| Alone, against neighbour noise | No noticeable effect expected | Can reduce it when applied to the right path |

For room acoustics and box-in-box systems continue with [Commercial and Special Space Acoustics](/ticari-ozel-mekan/); for neighbour noise see [Building Acoustics and Sound Insulation](/yapi-akustigi/).`,
  },
};
