import type { BlogPost } from '@revion/schemas';

type PostInput = Omit<BlogPost, 'locale' | 'author' | 'tags' | 'categories' | 'template'> &
  Partial<Pick<BlogPost, 'tags' | 'categories' | 'template'>>;

/** Turkish guide articles. Phase 2: "BlogPosts" collection in the CMS. */
export const postsTr: PostInput[] = [
  {
    slug: 'darbe-sesi-ve-hava-dogusu-ses-farki',
    title: 'Darbe sesi mi, hava doğuşlu ses mi? 1 dakikada ayırt edin',
    excerpt:
      'Doğru çözümün ilk adımı, sesin türünü bilmek. Komşu TV’si ile üst kat ayak sesi neden aynı yöntemle çözülmez?',
    doors: ['homeowners', 'projects'],
    category: 'Rehber',
    tags: ['darbe sesi', 'hava doğuşlu ses'],
    publishedAt: '2026-11-20',
    readingMinutes: 4,
    body: `## İki farklı ses, iki farklı yol

Evinize ulaşan sesler temelde iki yoldan gelir:

- **Hava doğuşlu ses:** Konuşma, televizyon, müzik, köpek havlaması. Ses havada yayılır, duvara çarpar ve duvarı titreştirerek size ulaşır.
- **Darbe (yapı doğuşlu) ses:** Ayak sesi, sandalye çekme, top sektirme, asansör ya da hidrofor tıkırtısı. Enerji doğrudan yapıya girer ve kolonlar, döşemeler üzerinden metrelerce taşınır.

## Kendi kendinize nasıl test edersiniz?

1. **Kulağınızı duvara yaklaştırın.** Ses belirgin biçimde artıyorsa büyük ihtimalle hava doğuşludur.
2. **Elinizi zemine veya duvara koyun.** Hafif bir titreşim hissediyorsanız darbe/titreşim sesi söz konusudur.
3. **Sesin yönünü düşünün.** "Her yerden geliyor gibi" hissettiren, yeri tam belirlenemeyen sesler çoğunlukla yapı doğuşludur.

## Neden önemli?

Hava doğuşlu seste **kütle ve sızdırmazlık** öne çıkar; darbe seste ise yapıyla **bağı koparmak** (esnek katmanlar, askılar, yüzer döşeme) gerekir. Yanlış teşhis, para harcayıp sonuç alamamak demektir.

Emin değilseniz sorun değil: keşif formunda **"Emin değilim"** seçeneğini işaretleyin, gerisini biz yerinde inceleyelim.`,
  },
  {
    slug: 'duvar-tipinizi-nasil-anlarsiniz',
    title: 'Duvarınızın tipini nasıl anlarsınız? Basit ipuçları',
    excerpt:
      'Betonarme, tuğla, gazbeton ya da alçıpan… Duvar tipini bilmek, hangi sistemin uygun olduğunu belirler.',
    doors: ['homeowners'],
    category: 'Rehber',
    tags: ['duvar', 'alçıpan', 'betonarme'],
    publishedAt: '2026-11-18',
    readingMinutes: 3,
    body: `## Vurma testi

Parmak eklemlerinizle duvara birkaç noktadan vurun:

- **Tok, sert ve kısa bir ses:** Betonarme veya dolu tuğla olabilir.
- **Boş, tınlayan bir ses:** Alçıpan ya da hafif bir bölme duvar olabilir.

## Priz ve anahtar kontrolü

Elektrik sigortasını kapattıktan sonra bir priz kapağını sökerseniz, kutunun arkasında **boşluk** görmek hafif bir duvara işaret eder.

## Duvar kalınlığı

Kapı kasası hizasından duvar kalınlığına bakın. 10 cm civarı ince duvarlar çoğunlukla hafif bölmedir; 20 cm ve üzeri daha çok dolu duvardır.

## Neden soruyoruz?

Hafif duvarlarda ses **boşlukta rezonansa** girer ve farklı bir çözüm gerektirir. Dolu duvarlarda ise kaplama sistemi ile duvarın önüne ayrık bir katman eklemek genellikle en verimli yoldur.

> İpucu: Testten emin olamadıysanız formda "Emin değilim" seçeneği her zaman var.`,
  },
  {
    slug: 'apartmanda-asansor-ve-hidrofor-gurultusu',
    title: 'Apartmanda asansör ve hidrofor gürültüsü: Nedenleri ve çözümleri',
    excerpt:
      'Gece duyulan uğultu, tık sesleri ve titreşim çoğunlukla bina makinelerinden gelir. Çözüm, makineyi yapıdan ayırmaktır.',
    doors: ['homeowners', 'mechanical'],
    category: 'Bina Mekanik Sistemleri',
    tags: ['asansör', 'hidrofor', 'titreşim'],
    publishedAt: '2026-11-15',
    readingMinutes: 5,
    body: `## Ses nereden geliyor?

Asansör makine dairesi, hidrofor ve kazan dairesindeki pompalar çalışırken **titreşim** üretir. Bu titreşim makine kaidesinden döşemeye, oradan kolon ve kirişlere geçer. Sonuç: makineden katlarca uzaktaki bir yatak odasında duyulan uğultu.

## Tipik belirtiler

- Asansör kalkış/duruşunda **tık** veya **güm** sesi
- Su kullanıldığında başlayan **uğultu**
- Gece sessizliğinde belirginleşen **sürekli vınlama**

## Çözüm yaklaşımı

1. **Ölçüm:** Kaynağın frekansı ve titreşim seviyesi belirlenir.
2. **İzolatör seçimi:** Makinenin ağırlığı ve devrine göre yaylı veya elastomer takozlar hesaplanır.
3. **Esnek bağlantılar:** Boru ve kanallar yapıya esnek bağlantılarla tutturulur.
4. **Doğrulama:** Uygulama sonrası tekrar ölçüm yapılır.

Bu işler genellikle **site yönetimi** ile birlikte planlanır. Ortak alan sorununu yaşıyorsanız formda kaynak olarak "Asansör / hidrofor" seçmeniz yeterli.`,
  },
  {
    slug: 'celik-ve-betonarme-yapilarda-ses-yalitimi',
    title: 'Çelik ve betonarme yapılarda ses yalıtımı neden farklı tasarlanır?',
    excerpt:
      'Kütle yasası, kütle-yay-kütle prensibi ve hafif çelik yapıların akustik zorlukları: müteahhit ve mimarlar için özet.',
    doors: ['projects', 'engineering'],
    category: 'Mühendislik',
    tags: ['hafif çelik', 'betonarme', 'kütle-yay-kütle'],
    publishedAt: '2026-11-10',
    readingMinutes: 6,
    body: `## Kütle yasası

Tek katmanlı bir yapı elemanında ses yalıtımı, kütle iki katına çıktığında yaklaşık **6 dB** artar. Betonarme döşeme ve duvarlar bu yüzden hava doğuşlu sese karşı avantajlıdır.

## Hafif ve ağır çelik yapılarda durum

Çelik yapılarda birim alan kütlesi düşüktür ve birleşim noktaları **yan yol (flanking)** iletimine açıktır. Yalnızca kalınlık artırmak verimsiz ve pahalıdır.

## Kütle-yay-kütle prensibi

İki kütle arasına esnek bir katman (yay) yerleştirildiğinde sistem, **rezonans frekansının** üzerindeki seslerde tek katmana göre çok daha yüksek yalıtım sağlar. Bu prensip:

- Yüzer şaplarda,
- Ayrık karkaslı duvarlarda,
- Titreşim askılı tavanlarda

kullanılır. Kritik olan, rezonans frekansını konfor bölgesinin altına çekmek ve tüm bağlantı noktalarında **ses köprülerini** önlemektir.

## Projede erken karar = düşük maliyet

Akustik detaylar tasarım aşamasında çözülürse ek maliyet, inşaat sonrası iyileştirmenin küçük bir bölümüne iner. Projelerinizi bu aşamada bizimle paylaşmanız m² maliyetini doğrudan düşürür.`,
  },
  {
    slug: 'endustriyel-gurultu-ve-ses-basinci',
    title: 'Endüstriyel gürültü: Ses basınç seviyesini düşürmenin yolları',
    excerpt:
      'Fabrika ve jeneratör odalarında dB(A) seviyesini düşürmek için kaynak–yol–alıcı yaklaşımı ve ölçümün önemi.',
    doors: ['engineering', 'mechanical'],
    category: 'Endüstriyel',
    tags: ['dB(A)', 'jeneratör', 'fabrika'],
    publishedAt: '2026-11-05',
    readingMinutes: 5,
    body: `## Kaynak – Yol – Alıcı

Endüstriyel gürültü kontrolünde üç seviyede müdahale edilir:

1. **Kaynakta:** Makine izolatörleri, kapsüller, susturucular.
2. **Yolda:** Bariyerler, akustik paneller, yüzer döşemeler, esnek bağlantılar.
3. **Alıcıda:** Kontrol odaları, kişisel koruyucular (son çare).

## Ölçüm olmadan tasarım olmaz

Doğru çözüm için önce **ses basınç seviyesi (dB(A))** ve frekans dağılımı ölçülür; titreşim kaynaklı sorunlarda ivme/hız ölçümleri eklenir. Hedef değerler, mevzuat ve çevresel sınırlar dikkate alınarak belirlenir.

## Telefonla ön ölçüm

Elinizde rapor yoksa, ücretsiz bir ses ölçer uygulamasıyla kaynağa 1 metre mesafeden alınan değer **ön bilgi** için yeterlidir. Kesin tasarım için kalibre cihazlarla yerinde ölçüm yaparız.

## Jeneratör odaları

Jeneratör odalarında gövde gürültüsünün yanında **egzoz** ve **havalandırma** açıklıkları en zayıf halkadır. Susturuculu menfezler ve yaylı kaide birlikte tasarlanmalıdır.`,
  },
];
