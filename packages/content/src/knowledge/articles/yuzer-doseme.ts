import { ARTICLE_CATEGORIES, PUBLISHED_AT, type Article } from './types';

export const floatingFloor: Article = {
  slug: 'yuzer-doseme-nasil-calisir',
  doors: ['building', 'commercial'],
  publishedAt: PUBLISHED_AT,
  tr: {
    title: 'Yüzer döşeme sistemlerinin çalışma prensibi',
    excerpt:
      'Yüzer döşeme, üzerinde yürünen katmanı yapıdan ayırır. Etkisini belirleyen yalnızca malzeme değil, kenarda ve geçişlerde temas kalmamasıdır.',
    seo: {
      title: 'Yüzer döşeme nasıl çalışır?',
      description:
        'Yüzer döşeme ve şap altı yüzer zemin nasıl çalışır, kenar bandı neden önemlidir, yüzer parkeden farkı nedir? Katmanlar ve kritik detaylar.',
    },
    category: ARTICLE_CATEGORIES.building.tr,
    tags: ['yüzer döşeme', 'yüzer şap', 'kenar bandı', 'darbe sesi'],
    body: `## Yüzer döşeme nedir? {#yuzer-doseme-nedir}

Taşıyıcı döşemenin üzerine elastik bir katman serilir, onun üzerine ayrı bir döşeme katmanı (genellikle şap) konur. Üst katman taşıyıcıdan ve duvarlardan mekanik olarak ayrıldığı için “yüzer” denir. Ayak sesi gibi darbeler önce bu üst katmanı titreştirir; elastik katman titreşimin taşıyıcı döşemeye geçişini zayıflatır.

Bu, [kütle-yay-kütle](/bilgi-merkezi/kutle-yay-kutle-sistemi/) ilkesinin döşemeye uygulanmış hâlidir: şap bir kütle, elastik katman yay, taşıyıcı döşeme diğer kütledir.

## Şap altı yüzer zemin hangi katmanlardan oluşur? {#sap-alti-yuzer-zemin}

1. Betonarme taşıyıcı döşeme: düzgün ve temiz yüzey
2. Darbe yalıtım levhası: elastik malzeme, boşluksuz döşenir
3. Ayırıcı örtü: şap suyunun levha aralarına sızmasını önler
4. Çimento esaslı şap: kütleyi sağlar
5. Kaplama: seramik, parke ya da başka bir bitiş
6. Çevrede kenar bandı: şaptan önce yerleştirilir, şap ve kaplamanın duvarla temasını keser

Şapın kalınlığı ve donatısı, elastik katmanın sıkışması ve taşıyacağı yükle birlikte belirlenir.

## Kenar bandı neden önemlidir? {#kenar-bandi}

Kenar bandı, yüzer şabın duvar ve kolonlarla temas etmesini engelleyen elastik şerittir. Şap duvara değerse darbe enerjisi duvardan alt kata geçer ve yüzer sistemin faydası azalır. Bant, şap ve kaplama bittikten sonra taşan kısmından kesilir; süpürgelik de zeminle sert temas etmeyecek biçimde monte edilir.

## Yüzer şap ile yüzer parke aynı şey mi? {#yuzer-sap-yuzer-parke-farki}

Hayır. “Yüzer şap”, kütleli ve elastik katmanla ayrılmış bir sistemdir. “Yüzer parke” ise genellikle parkenin zemine yapıştırılmadan döşenmesi anlamına gelir. İnce altlıkla yapılan yüzer parke üst tabakadaki tıkırtıyı azaltabilir, ancak tok topuk seslerinde sınırlı kalabilir.

## Elastik katman nasıl seçilir? {#elastik-katman-nasil-secilir}

Levhanın yalnızca kalınlığı değil, dinamik rijitliği önemlidir. Daha esnek bir katman sistemin doğal frekansını düşürür ve etkili olduğu frekans aralığını genişletir. Ancak çok yumuşak bir katman yük altında fazla çöker, şapta çatlak ve kenarda oturma riski doğurur. Seçim, akustik hedef ile taşıma koşulları arasında dengelenir.

Spor salonu gibi yüksek darbeli ya da müzik stüdyosu gibi bas içeriği yüksek mekânlarda daha düşük doğal frekanslı sistemler gerekebilir; bunlar ayrıca hesaplanır.

## Uygulamada kritik noktalar {#uygulamada-kritik-noktalar}

- Boru ve kabloların elastik katmanı delmeden, ayrı bir tesviye katmanında çözülmesi
- Boru geçişlerinde şap ile boru arasında elastik ayırıcı bırakılması
- Levha aralarına harç sızmaması
- Kapı eşiğinde şapın kesintiye uğratılması
- Islak hacimlerde su yalıtımıyla birlikte detaylandırma

Tek bir harç köprüsü bile sistemin etkisini belirgin biçimde azaltabilir. Bu yüzden katmanlar kapanmadan önce kontrol edilmelidir.

## Ne zaman uygundur? {#ne-zaman-uygundur}

En uygun zaman inşaat ya da kapsamlı yenileme aşamasıdır; mevcut döşemede yükseklik, kapı kotları ve ek yük değerlendirilir. Mevcut bir dairede alternatif, alt katta yapılan elastik askılı tavandır; iki yaklaşımı [üst kattan gelen darbe sesi](/bilgi-merkezi/ust-kattan-gelen-darbe-sesi/) yazısında karşılaştırdık. Hizmet kapsamı için [Yapı Akustiği ve Ses Yalıtımı](/yapi-akustigi/) sayfasına bakabilirsiniz.`,
  },
  en: {
    title: 'How floating floor systems work',
    excerpt:
      'A floating floor separates the layer you walk on from the structure. Its effect depends not only on the material but on leaving no contact at edges and penetrations.',
    seo: {
      title: 'How does a floating floor work?',
      description:
        'How floating floors and floating screeds work, why the edge strip matters and how they differ from floating parquet: layers and critical details.',
    },
    category: ARTICLE_CATEGORIES.building.en,
    tags: ['floating floor', 'floating screed', 'edge strip', 'impact sound'],
    body: `## What is a floating floor? {#yuzer-doseme-nedir}

An elastic layer is laid on the structural slab, and a separate floor layer (usually screed) is placed on top of it. It is called “floating” because the top layer is mechanically separated from the structure and the walls. Impacts such as footsteps first make this top layer vibrate; the elastic layer weakens the transfer to the slab.

This is the [mass-spring-mass](/bilgi-merkezi/kutle-yay-kutle-sistemi/) principle applied to a floor: the screed is one mass, the elastic layer the spring, the slab the other mass.

## Which layers make up a floating screed floor? {#sap-alti-yuzer-zemin}

1. Reinforced concrete slab: a level, clean surface
2. Impact insulation board: elastic material, laid without gaps
3. Separating sheet: stops screed water running between the boards
4. Cement-based screed: provides the mass
5. Finish: tiles, parquet or another covering
6. Edge strip all round: fitted before the screed, keeps screed and finish off the wall

The thickness and reinforcement of the screed are decided together with the compression of the elastic layer and the load it will carry.

## Why does the edge strip matter? {#kenar-bandi}

The edge strip is an elastic band that stops the floating screed from touching walls and columns. If the screed touches the wall, impact energy passes through the wall to the floor below and the benefit of the floating system is reduced. The strip is trimmed only after the screed and finish are complete, and the skirting is fitted without rigid contact with the floor.

## Is a floating screed the same as floating parquet? {#yuzer-sap-yuzer-parke-farki}

No. A “floating screed” is a system with mass, separated by an elastic layer. “Floating parquet” usually means parquet laid without being glued to the floor. On a thin underlay it can reduce light tapping, but may be of limited help against dull heel thuds.

## How is the elastic layer chosen? {#elastik-katman-nasil-secilir}

Not only the thickness of the board matters but its dynamic stiffness. A softer layer lowers the natural frequency of the system and widens the range in which it works. But a layer that is too soft compresses too much under load, with a risk of cracks in the screed and settlement at the edges. The choice balances the acoustic target and the loads.

Spaces with strong impacts, such as gyms, or with a lot of bass, such as music studios, may need systems with a lower natural frequency; these are calculated separately.

## Critical points on site {#uygulamada-kritik-noktalar}

- Pipes and cables run in a separate levelling layer, without cutting through the elastic layer
- An elastic separator between screed and pipe at penetrations
- No mortar seeping between the boards
- The screed interrupted at door thresholds
- Details worked out together with waterproofing in wet rooms

Even a single mortar bridge can noticeably reduce the effect of the system. That is why the layers should be checked before they are covered.

## When is it suitable? {#ne-zaman-uygundur}

The best time is during construction or a full renovation; in an existing floor, height, door levels and added load are assessed. In an existing flat the alternative is a ceiling on elastic hangers in the room below; the two are compared in [impact sound from the floor above](/bilgi-merkezi/ust-kattan-gelen-darbe-sesi/). For our services see [Building Acoustics and Sound Insulation](/yapi-akustigi/).`,
  },
};
