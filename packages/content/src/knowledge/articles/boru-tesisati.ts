import { ARTICLE_CATEGORIES, PUBLISHED_AT, type Article } from './types';

export const pipework: Article = {
  slug: 'boru-tesisatinda-titresim-ve-ses',
  doors: ['mechanical', 'building'],
  publishedAt: PUBLISHED_AT,
  tr: {
    title: 'Boru tesisatında titreşim ve ses iletimi',
    excerpt:
      'Borular hem titreşimi taşır hem de ses yayar. Askı, geçiş ve ceketleme bu iki soruna ayrı ayrı cevap verir.',
    seo: {
      title: 'Boru tesisatında titreşim ve ses iletimi',
      description:
        'Boru sesi neden odaya ulaşır? Esnek bağlantı, titreşim izolasyonlu askı, duvar geçişi ve boru ceketlemenin görevleri ve sınırları.',
    },
    category: ARTICLE_CATEGORIES.mechanical.tr,
    tags: ['boru', 'tesisat', 'askı', 'boru ceketleme'],
    body: `## Boru iki ayrı iş yapar {#boru-iki-ayri-is-yapar}

Bir boru hattı akustik açıdan iki şekilde davranır:

- **Titreşimi taşır.** Pompa, vana ya da akış kaynaklı titreşim boru cidarı ve içindeki akışkan boyunca ilerler, kelepçelerden yapıya geçer.
- **Ses yayar.** Titreşen boru cidarı çevresindeki havaya ses verir. Yüksek hızlı akış, vana ve dirseklerde bu daha belirgindir.

İki davranış farklı önlem ister. Boruyu sarmak kelepçeden geçen titreşimi durdurmaz; askıyı izole etmek de cidardan yayılan sesi azaltmaz.

## Sesin kaynağı nerede aranır? {#sesin-kaynagi-nerede-aranir}

- **Pompa ve kompresör:** Dönüş hızına bağlı, sürekli uğultu
- **Akış:** Dar kesit, ani dönüş ve kısılmış vanada artan hışırtı
- **Koç darbesi:** Vana ya da çekvalf ani kapandığında duyulan vuruntu
- **Isıl hareket:** Isınan borunun kelepçede kaymasıyla oluşan tıkırtı
- **Atık su:** Düşen suyun dirseğe çarpmasıyla oluşan ses

Basınç, hız ya da vana seçimiyle ilgili bir sorun varsa önce tesisatın kendisi ele alınır.

## Esnek bağlantı ne sağlar? {#esnek-baglanti-ne-saglar}

Esnek bağlantı (kompansatör), izolatör üzerindeki makinenin borudan bağımsız hareket etmesine izin verir ve boru cidarındaki titreşimin bir bölümünü keser. Sınırları da vardır: basınç altında sertleşir, akışkanın içinden ilerleyen basınç dalgalarını tek başına durdurmaz. Doğru sabit nokta ve kılavuzlama olmadan kullanılması hattı zorlayabilir.

## Askı, kelepçe ve duvar geçişleri {#aski-kelepce-ve-duvar-gecisleri}

- Ekipmana yakın bölümde yaylı ya da elastomerli askılar, borunun titreşimini tavana aktarmasını sınırlar.
- Hafif bölme duvar yerine rijit ve ağır yapı elemanlarına bağlanmak tercih edilir. Hafif duvar daha kolay titreşir ve sesi odaya yayar.
- Duvar ve döşeme geçişinde boru kovandan geçirilir, aradaki boşluk esnek ve sızdırmaz malzemeyle kapatılır. Yangın bölmesi geçişlerinde yangın dayanımı şartı ayrıca sağlanır.

Borunun harçla duvara gömülmesi [ses köprüsü](/bilgi-merkezi/ses-koprusu-dolayli-ses-iletimi/) oluşturur.

## Boru ceketleme ne zaman kullanılır? {#boru-ceketleme-ne-zaman-kullanilir}

Ceketleme, cidardan yayılan sesi azaltmaya yöneliktir. Tipik düzende boru önce mineral yün gibi gözenekli bir katmanla, ardından ağır ve sızdırmaz bir dış katmanla sarılır. Gözenekli katman burada yay ve yutucu görevi görür; dış katman kütleyi sağlar.

Etkisi frekansa bağlıdır. Orta ve yüksek frekanslarda daha belirgindir, düşük frekanslarda sınırlı kalır; sistemin rezonans bölgesinde kazanç oluşmayabilir, hatta ses bir miktar artabilir. Yalnızca ince köpük sarmak ısı yalıtımı sağlar ama ağır bir dış katman olmadan ses üzerindeki etkisi sınırlıdır.

Endüstriyel hatlarda yüzey sıcaklığı, yoğuşma, korozyon, sökülebilirlik ve yangın sınıfı katman seçimini belirler.

## Değerlendirme sırası {#degerlendirme-sirasi}

1. Ses yalnızca su ya da makine çalışırken mi duyuluyor?
2. Boru yakınında mı, yoksa duvarın genelinden mi geliyor?
3. Hat nereden geçiyor, nerelerde sabitlenmiş?

Bu soruların cevabı, işin askı ve bağlantı mı yoksa ceketleme mi gerektirdiğini gösterir; gerektiğinde ikisi birlikte planlanır. Tesislere yönelik çalışmalarımız için [Mekanik ve Endüstriyel Akustik](/mekanik-endustriyel/), konut içi tesisat sesi için [Yapı Akustiği ve Ses Yalıtımı](/yapi-akustigi/) sayfasına bakabilirsiniz.`,
  },
  en: {
    title: 'Vibration and sound transmission in pipework',
    excerpt:
      'Pipes both carry vibration and radiate sound. Hangers, penetrations and lagging answer these two problems separately.',
    seo: {
      title: 'Vibration and sound transmission in pipework',
      description:
        'Why pipe noise reaches a room, and what flexible connections, isolated hangers, wall penetrations and pipe lagging can and cannot do.',
    },
    category: ARTICLE_CATEGORIES.mechanical.en,
    tags: ['pipe', 'services', 'hanger', 'pipe lagging'],
    body: `## A pipe does two things {#boru-iki-ayri-is-yapar}

Acoustically, a pipe run behaves in two ways:

- **It carries vibration.** Vibration from a pump, valve or the flow travels along the pipe wall and the fluid inside it, and enters the building through the clamps.
- **It radiates sound.** The vibrating pipe wall gives off sound to the air around it. This is more noticeable at high flow speeds, valves and bends.

The two need different measures. Wrapping a pipe does not stop vibration passing through a clamp, and isolating a hanger does not reduce the sound radiated by the wall.

## Where to look for the source {#sesin-kaynagi-nerede-aranir}

- **Pump and compressor:** a constant hum linked to the speed
- **Flow:** a hiss that rises at narrow sections, sharp bends and throttled valves
- **Water hammer:** a knock when a valve or check valve closes suddenly
- **Thermal movement:** ticking as a warming pipe slides in its clamp
- **Waste water:** the sound of falling water hitting a bend

If pressure, flow speed or valve selection is the problem, the installation itself is dealt with first.

## What does a flexible connection do? {#esnek-baglanti-ne-saglar}

A flexible connection lets a machine on isolators move independently of the pipe and cuts part of the vibration in the pipe wall. It has limits: it stiffens under pressure and does not, on its own, stop pressure waves travelling through the fluid. Used without proper anchors and guides, it can overload the pipe run.

## Hangers, clamps and wall penetrations {#aski-kelepce-ve-duvar-gecisleri}

- Near the equipment, spring or elastomer hangers limit the vibration passed to the ceiling.
- Fixing to stiff, heavy building elements is preferred to a light partition. A light wall vibrates more easily and radiates sound into the room.
- At walls and floors the pipe runs through a sleeve, and the gap is closed with a flexible, airtight material. At fire compartment penetrations the fire resistance requirement is met as well.

A pipe set in mortar in the wall creates a [sound bridge](/bilgi-merkezi/ses-koprusu-dolayli-ses-iletimi/).

## When is pipe lagging used? {#boru-ceketleme-ne-zaman-kullanilir}

Lagging is meant to reduce the sound radiated by the pipe wall. In a typical build-up the pipe is wrapped in a porous layer such as mineral wool, then in a heavy, airtight outer layer. The porous layer works as spring and absorber; the outer layer provides the mass.

The effect depends on frequency. It is clearer at medium and high frequencies and limited at low ones; around the resonance of the system there may be no gain, or even a slight increase. Thin foam alone provides thermal insulation, but without a heavy outer layer its effect on sound is limited.

On industrial lines, surface temperature, condensation, corrosion, removability and fire class decide the layers.

## Order of assessment {#degerlendirme-sirasi}

1. Is the noise heard only while water or a machine is running?
2. Does it come from near the pipe or from the wall as a whole?
3. Where does the line run, and where is it fixed?

The answers show whether the job calls for hangers and connections or for lagging; where needed, both are planned together. For industrial sites see [Mechanical and Industrial Acoustics](/mekanik-endustriyel/); for plumbing noise in homes see [Building Acoustics and Sound Insulation](/yapi-akustigi/).`,
  },
};
