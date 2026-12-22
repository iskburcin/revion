/**
 * Turkish bodies of the corporate and legal pages (Z7, ADR-0024). Source: the ux-content
 * drafts (docs/private/legal-drafts, 2026-12-20). DRAFTS: not lawyer-approved (Z-S5).
 * Syntax (rendered by apps/web/src/lib/legal-body.ts):
 *  - `<!-- TODO(abi|hukuk|dev) N.. -->` marks an open point, never rendered. This repo is public: the
 *    full notes live in docs/private/legal-drafts/acik-notlar.md (tested, ADR-0028);
 *  - `<!-- if:flag -->…<!-- /if:flag -->` shows a block only when the flag is on
 *    (paymentBadges, installments, email, domain, vkn, leadApi, deviceOnly);
 *  - `{{token}}` is filled from the site identity (legalName, taxOffice, vkn, address, phone,
 *    email, domain).
 */
import type { LegalPageSlug } from '@zarf/schemas';

export const legalBodiesTr: Record<LegalPageSlug, string> = {
  'hakkimizda': `**ZARF Akustik** — *Mekanik ve Yapı Akustiği | Ses ve Titreşim İzolasyonu Projelendirme ve Uygulama*

ZARF Akustik; konut, ticari mekân, bina mekanik sistemleri ve endüstriyel tesislerde hava doğuşlu ses, darbe sesi ve yapısal titreşim problemlerine yönelik çözümler geliştiren bir **projelendirme ve uygulama** firmasıdır.

İşe sorunu anlamakla başlarız: ses ya da titreşim nereden doğuyor, hangi yolla yayılıyor, nerede duyuluyor? Ardından kaynağa ve iletim yoluna göre uygulanabilir bir sistem tasarlar, teknik şartname ve mahal listesiyle tanımlar, sahada uygularız. Projelendirme, malzeme seçimi ve uygulama tek bir bütün olarak yürür; böylece sahadaki uygulama tasarıma göre yürütülür ve kontrol edilir.

Gerektiğinde **akredite ölçüm kuruluşları** ve uzman çözüm ortaklarımızla birlikte çalışarak keşiften doğrulama ölçümüne kadar uçtan uca hizmet sunarız. <!-- TODO(abi) N01 -->

Ön kontroller ve saha gözlemleri, akredite ölçüm raporu yerine geçmez; hangi değerlendirmenin hangi kapsamda yapıldığını her işte açıkça belirtiriz.

## Çalıştığımız alanlar
- **Mekanik ve Endüstriyel Akustik:** hidrofor ve pompa daireleri, jeneratör, kompresör ve chiller, ekipman titreşim izolasyonu, endüstriyel boru ceketleme, akustik kabin ve susturucular.
- **Yapı Akustiği ve Ses Yalıtımı:** duvar ve tavan sistemleri, darbe sesi ve yüzer döşemeler, ses köprüleri ve yapısal iletim yolları.
- **Ticari ve Özel Mekân Akustiği:** restoran ve kafeler, ofis ve toplantı odaları, spor salonları, müzik stüdyoları, ev sineması, hacim akustiği.

## Hizmet bölgesi
Merkezimiz Karacabey / Bursa'dadır. Yerinde keşif ve uygulamayı Bursa ve Marmara Bölgesi'nde yürütürüz; büyük ölçekli endüstriyel projelerde Türkiye genelinde çalışabiliriz.

## Yaklaşımımız
Sonuç vaat etmeyiz; hedef belirleriz. Her projede ulaşılması amaçlanan akustik performansı, mevcut yapının koşullarını ve sınırlarını baştan konuşur, değerlendirmeyi ölçülebilir ve savunulabilir ölçütlere dayandırırız.

> *Lüks görünen değil, duyulmayandır.* <!-- TODO(abi) N02 -->

<!-- TODO(abi) N03 -->

<!-- TODO(hukuk) N04 -->
`,

  'iletisim': `Projenizi ya da yaşadığınız ses veya titreşim sorununu kısaca anlatın; size uygun ilk adımı birlikte belirleyelim.

<!-- TODO(abi) N05 -->

## Ön değerlendirme
Formu doldurursanız sorunu daha hızlı anlarız. Üç kısa adımdır: proje ve kaynak, belirtiler, iletişim bilgileri (isterseniz fotoğraf veya video da ekleyebilirsiniz).

Ön değerlendirme bilgi amaçlıdır; kesin teşhis, teklif ya da performans taahhüdü değildir. Kesin kapsam ve fiyat, gerektiğinde yapılan yerinde keşiften sonra yazılı teklifle belirlenir.

## Hizmet bölgesi
Karacabey / Bursa merkezliyiz. Yerinde keşif ve uygulamayı Bursa ve Marmara Bölgesi'nde yapıyoruz; büyük endüstriyel projelerde Türkiye genelinde çalışabiliyoruz.

## Harita
Harita, Google Haritalar üzerinden gösterilir. Gizliliğiniz için harita siz **"Haritayı göster"** butonuna basana kadar yüklenmez; yüklediğinizde Google'a bağlantı kurulur ve Google kendi çerezlerini kullanabilir. Ayrıntılar: [Çerez Politikası](/cerez-politikasi/).

## Kişisel verileriniz
İletişim kanallarımız üzerinden paylaştığınız bilgiler, talebinize dönüş yapmak amacıyla işlenir. Ayrıntılar için [KVKK Aydınlatma Metni](/kvkk/) ve [Gizlilik Politikası](/gizlilik/) sayfalarına bakabilirsiniz.

WhatsApp ile yazdığınızda mesajınız WhatsApp (Meta) altyapısı üzerinden iletilir; bu kanalı kullanmak isteğe bağlıdır. Telefonla<!-- if:email --> veya e-postayla<!-- /if:email --> da ulaşabilirsiniz.
<!-- TODO(hukuk) N06 -->

`,

  'hizmet-ve-odeme-sureci': `## Neden sabit fiyat yayınlamıyoruz?
Sitemizde sabit metrekare birim fiyatı yayınlanmaz. Her yapının ses ve titreşim kaynağı, frekans yapısı, iletim yolu ve hedeflenen akustik performansı farklıdır. Aynı metrekarede iki iş, bambaşka sistemler gerektirebilir. Bu nedenle fiyatı, işi tanıdıktan sonra yazılı teklifle veririz.

## Süreç adım adım

**1. Ön değerlendirme ve yerinde keşif**

Talebinizi form, telefon, WhatsApp veya e-posta ile alırız. Gerekirse yerinde inceleme yapar, ihtiyaç duyulursa akustik ölçüm planlarız. Keşif ve ulaşım koşullarını keşiften önce yazılı olarak bildiririz. Ön değerlendirme bağlayıcı bir teşhis değildir.
<!-- TODO(abi) N07 -->

**2. Teklif ve sistem kurgusu**

Yapıya özel sistem tasarımı, malzeme ve uygulama kapsamını içeren yazılı teklif hazırlarız. Teklifte en az şunlar yer alır: işin kapsamı ve teknik detayları, toplam bedel (vergiler dahil olarak açıkça), ödeme planı, tahmini uygulama süresi, teklifin geçerlilik süresi ve hedeflenen performansa ilişkin varsayımlar ile sınırlar.

**3. Onay, sözleşme ve ön bilgilendirme**

Teklifi onayladığınızda, tüketici iseniz önce [Ön Bilgilendirme Formu](/on-bilgilendirme-formu/) ve [Mesafeli Hizmet Sözleşmesi](/mesafeli-hizmet-sozlesmesi/) size iletilir; onayınız kalıcı veri saklayıcıyla (ör. e-posta) teyit edilir. Kurumsal müşterilerle sözleşme koşulları ayrıca yazılı olarak belirlenebilir.

**4. Ödeme**

Ödeme iki yolla yapılabilir:
- **Banka havalesi / EFT:** Teklifte belirtilen firma hesabına.
- **Linkle Ödeme (kredi / banka kartı):** Teklif onaylandıktan sonra, onaylanan tutar için size özel bir ödeme linki oluştururuz. Link, lisanslı ödeme kuruluşunun kendi ödeme sayfasını açar. <!-- TODO(abi) N08 -->

**Kart bilgileriniz sitemizde girilmez ve ZARF Akustik tarafından görülmez, saklanmaz.** Kart işlemleri yalnızca ödeme kuruluşunun sayfasında yapılır. Ödeme linkini yalnızca bilinen iletişim kanallarımızdan (telefon numaramız<!-- if:email -->, {{email}}<!-- /if:email -->) göndeririz; şüphe duyarsanız ödeme yapmadan önce bizi arayın. Kart bilgilerinizi telefonla, e-postayla veya WhatsApp üzerinden istemeyiz.

Onaylanan projelerde, işin büyüklüğüne göre **aşamalı ödeme** planlanabilir (ör. avans, malzeme teslimi, iş bitimi). Ödeme planı teklifte yazılı olarak yer alır.
<!-- TODO(abi) N09 -->

<!-- TODO(abi) N10 -->
<!-- if:installments -->
Kredi kartına tek çekim veya taksitli ödeme seçenekleri sunulmaktadır. Taksit sayısı ve koşulları, ödeme kuruluşu ve kartınızı veren bankaya göre değişir; ödeme sayfasında gösterilir.
<!-- /if:installments -->

<!-- if:paymentBadges -->
Kartla ödemeler, ödeme kuruluşunun SSL ile şifrelenen ödeme sayfasında alınır. Kabul edilen kartlar: Visa, Mastercard, Troy. <!-- TODO(abi) N11 -->
<!-- /if:paymentBadges -->

**5. Uygulama ve teslim**

Ödeme planındaki ilgili adım tamamlandığında malzeme tedariki ve uygulama takvimi başlatılır. Takvim, saha hazırlığına ve varsa yapı yönetimi izinlerine göre sizinle birlikte belirlenir. İş bitiminde birlikte kontrol yapılır ve teslim tutanağı düzenlenir. Teklifte öngörülmüşse doğrulama ölçümü yapılır veya akredite ölçüm kuruluşuna yönlendirilir.

## Fatura
Her ödeme için yasal mevzuata uygun fatura düzenlenir. <!-- TODO(abi) N12 -->

## İptal, değişiklik ve iade
İptal, cayma ve iade koşulları müşteri tipine (tüketici / kurumsal) ve işin hangi aşamada olduğuna göre değişir. Ayrıntılar: [İptal, İade ve Cayma Koşulları](/iptal-iade-cayma/).

## Sorularınız için
{{phone}}<!-- if:email --> · {{email}}<!-- /if:email -->
`,

  'mesafeli-hizmet-sozlesmesi': `<!-- TODO(hukuk) N13 -->

## 1. Taraflar

**Hizmet Sağlayıcı**
Unvan: {{legalName}} (şahıs işletmesi) <!-- TODO(abi) N14 -->
Adres: {{address}}

Vergi dairesi / VKN: {{taxOffice}} V.D. / {{vkn}}
Telefon: {{phone}}<!-- if:email --> · E-posta: {{email}}<!-- /if:email -->
(Bundan sonra "HİZMET SAĞLAYICI")

**Alıcı**

Ad soyad / unvan, adres, telefon, e-posta ve (kurumsal ise) vergi bilgileri: onaylanan teklif formunda yer aldığı şekilde.

(Bundan sonra "ALICI")

İşbu sözleşme, ALICI'nın uzaktan iletişim araçları (e-posta, telefon, WhatsApp, web sitesi) üzerinden onayladığı teklif ve HİZMET SAĞLAYICI tarafından gönderilen ödeme linki veya banka havalesi yoluyla yapılan ödeme kapsamında, taraflar fiziksel olarak bir arada bulunmaksızın elektronik ortamda kurulmuştur.

## 2. Tanımlar
- **Teklif formu:** HİZMET SAĞLAYICI'nın keşif veya ön değerlendirme sonrasında hazırladığı; kapsamı, metrajı, teknik detayları, bedeli, ödeme planını ve süreyi gösteren yazılı belge. Bu sözleşmenin ayrılmaz ekidir.
- **Tüketici:** Ticari veya mesleki olmayan amaçlarla hareket eden gerçek veya tüzel kişi (6502 s. Kanun md. 3).
- **Kalıcı veri saklayıcısı:** E-posta, PDF gibi bilginin değiştirilmeden saklanmasını sağlayan araç.

## 3. Konu
Sözleşmenin konusu, ALICI'nın talebi üzerine hazırlanan ve ALICI tarafından onaylanan teklif formunda kapsamı, metrajı ve teknik detayları belirtilen ses ve titreşim izolasyonu, akustik düzenleme, keşif, ölçüm koordinasyonu veya analiz hizmetinin sunulması ve bedelinin ödenmesine ilişkin tarafların hak ve yükümlülüklerinin belirlenmesidir.

## 4. Ön bilgilendirme ve sözleşmenin kurulması
4.1. ALICI, sözleşme kurulmadan önce [Ön Bilgilendirme Formu](/on-bilgilendirme-formu/)'nu okuduğunu ve bu bilgileri kalıcı veri saklayıcısıyla aldığını teyit eder.

4.2. Sözleşme, ALICI'nın teklif formunu ve bu sözleşmeyi yazılı veya elektronik olarak onaylamasıyla kurulur. HİZMET SAĞLAYICI, kurulan sözleşmeyi ve teklif formunu ALICI'ya kalıcı veri saklayıcısıyla iletir.
4.3. Teklif formu ile bu sözleşme arasında çelişki olursa, ALICI lehine olan hüküm uygulanır. <!-- TODO(hukuk) N15 -->

## 5. Hizmet bedeli ve ödeme
5.1. Hizmet bedeli, teklif formunda belirtilen ve **vergiler dahil toplam tutar** olarak açıkça gösterilen bedeldir. <!-- TODO(hukuk) N16 -->
5.2. Ödeme; HİZMET SAĞLAYICI'nın lisanslı ödeme kuruluşu aracılığıyla oluşturduğu ödeme linki üzerinden kredi veya banka kartıyla ya da teklif formunda belirtilen banka hesabına havale/EFT ile yapılır. <!-- TODO(abi) N17 -->
5.3. Kart bilgileri yalnızca ödeme kuruluşunun sayfasında girilir; HİZMET SAĞLAYICI kart bilgilerine erişmez ve bunları saklamaz.

5.4. Aşamalı ödeme öngörülmüşse aşamalar ve tutarları teklif formunda yazılıdır.
<!-- if:installments -->
5.5. Kartla ödemelerde ödeme kuruluşu ve bankanın sunduğu tek çekim veya taksit seçenekleri kullanılabilir; taksit koşulları ödeme sayfasında gösterilir. <!-- TODO(abi) N18 -->
<!-- /if:installments -->
5.6. Teklifte öngörülmeyen, ALICI'nın talebiyle doğan ek işler; ancak ALICI'nın yazılı onayı alınmış ek teklifle yapılır ve faturalanır.

## 6. İfa ve teslim
6.1. Uygulama, teklif formunda belirtilen süre içinde ve taraflarca kararlaştırılan takvime göre yapılır. <!-- TODO(hukuk) N19 -->
6.2. Mücbir sebepler ile ALICI'dan kaynaklanan saha hazırlığı, erişim veya izin gecikmeleri süreye eklenir; HİZMET SAĞLAYICI bu durumu öğrendiğinde ALICI'ya gecikmeksizin bildirir.

6.3. İş bitiminde taraflar birlikte kontrol yapar ve teslim tutanağı düzenlenir.

## 7. Tarafların yükümlülükleri
7.1. HİZMET SAĞLAYICI, hizmeti teklif formundaki kapsam ve teknik detaylara, yürürlükteki mevzuata ve işin gereklerine uygun olarak yerine getirir.

7.2. ALICI; uygulama alanına erişimi sağlamak, gerekiyorsa yapı yönetimi / kat malikleri ve diğer izinleri almak, alanın uygulamaya hazır olmasını sağlamak ve bilinen yapısal, tesisat veya saha koşullarını HİZMET SAĞLAYICI'ya bildirmekle yükümlüdür.
<!-- TODO(abi) N20 -->

## 8. Akustik performans hedefi
8.1. Teklif formunda belirtilen akustik değerler, keşif ve mevcut bilgilere göre belirlenen **tasarım hedefleridir**. Elde edilen sonuç; mevcut yapının durumu, yan yol (flanking) iletimleri, teklif dışı yapı elemanları ve ALICI'nın veya üçüncü kişilerin sonradan yaptığı değişikliklerden etkilenebilir.

8.2. Teklif formunda açıkça doğrulama ölçümü öngörülmüşse, ölçümün yöntemi, kapsamı ve kabul ölçütü teklif formunda yazılır.

8.3. Bu madde, ALICI'nın kanundan doğan ayıplı hizmet haklarını sınırlamaz.

## 9. Cayma hakkı
Cayma hakkının kullanımı, süresi, istisnaları ve iade usulü [İptal, İade ve Cayma Koşulları](/iptal-iade-cayma/) ile Ön Bilgilendirme Formu'nda düzenlenmiştir ve bu sözleşmenin parçasıdır. Tüketici olmayan ALICI'lar için cayma hakkı yoktur; iptal koşulları teklif formuna göre belirlenir.

## 10. Ayıplı hizmet
Hizmetin ayıplı olması hâlinde tüketici ALICI, 6502 sayılı Kanun md. 15 uyarınca hizmetin yeniden görülmesi, ayıp oranında bedelden indirim, ücretsiz onarım veya sözleşmeden dönme haklarından birini kullanabilir. Kurumsal ALICI'lar için 6098 sayılı Türk Borçlar Kanunu'nun eser sözleşmesine ilişkin hükümleri uygulanır.
<!-- TODO(hukuk) N21 -->

## 11. Mücbir sebep
Tarafların kontrolü dışında gelişen, önceden öngörülemeyen ve yükümlülüğün ifasını engelleyen olaylar (doğal afet, salgın, savaş, genel grev, resmî makam kararı vb.) süresince taraflar sorumlu tutulmaz. Mücbir sebep 30 günden uzun sürerse taraflardan biri sözleşmeyi feshedebilir; bu durumda yapılmış işin bedeli dışındaki ödemeler iade edilir. <!-- TODO(hukuk) N22 -->

## 12. Kişisel veriler
ALICI'nın kişisel verileri, [KVKK Aydınlatma Metni](/kvkk/) çerçevesinde ve sözleşmenin ifası amacıyla işlenir.

## 13. Uyuşmazlıkların çözümü
13.1. **Tüketici ALICI'lar için:** Ticaret Bakanlığınca her yıl ilan edilen parasal sınırlar dahilinde, tüketicinin yerleşim yerindeki veya tüketici işleminin yapıldığı yerdeki **Tüketici Hakem Heyetleri**; bu sınırların üzerindeki uyuşmazlıklarda **Tüketici Mahkemeleri** yetkilidir. Kanunda öngörülen hâllerde dava açılmadan önce arabulucuya başvuru zorunludur.
13.2. **Kurumsal ALICI'lar için:** Karacabey (Bursa) Mahkemeleri ve İcra Daireleri yetkilidir. <!-- TODO(hukuk) N23 -->
<!-- TODO(hukuk) N24 -->

## 14. Kayıtların saklanması ve delil
HİZMET SAĞLAYICI, ön bilgilendirme ve sözleşme kayıtlarını mevzuatta öngörülen süre boyunca saklar (Mesafeli Sözleşmeler Yönetmeliği md. 18 uyarınca en az 3 yıl). Taraflar arasındaki yazışmalar, e-posta ve ödeme kayıtları HMK md. 193 çerçevesinde delil niteliğindedir. <!-- TODO(hukuk) N25 -->

## 15. Yürürlük
Bu sözleşme ALICI'nın onayıyla yürürlüğe girer. Bir nüshası ALICI'ya kalıcı veri saklayıcısıyla iletilir.

**Sözleşme tarihi:** [onay tarihi] · **Teklif no:** [teklif ref]
`,

  'on-bilgilendirme-formu': `Bu form, 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği uyarınca, sözleşme kurulmadan önce sizi bilgilendirmek için hazırlanmıştır.

## 1. Hizmet sağlayıcı
- **Unvan:** {{legalName}} (şahıs işletmesi) <!-- TODO(abi) N26 -->
- **Adres:** {{address}}
- **Vergi dairesi / VKN:** {{taxOffice}} V.D. / {{vkn}}
<!-- TODO(abi) N27 -->
- **Telefon:** {{phone}}
<!-- if:email -->
- **E-posta:** {{email}}
<!-- /if:email -->

## 2. Hizmetin temel nitelikleri
[Teklif formundaki kapsam: hizmet türü (ör. mekanik ekipman titreşim izolasyonu / duvar ses yalıtımı sistemi / keşif ve analiz), uygulama alanı ve metrajı, kullanılacak sistem ve malzemelerin özeti, varsa doğrulama ölçümü.]

Teklifte belirtilen akustik değerler tasarım hedefidir. Ulaşılan sonuç mevcut yapı koşullarından etkilenebilir; varsayımlar ve sınırlar teklif formunda yazılıdır.

## 3. Toplam bedel
- **Vergiler dahil toplam bedel:** [tutar] TL
- **Ek masraflar:** [varsa nakliye, iskele, atık bertarafı vb. — yoksa "Yoktur."]
- **Teklifin geçerlilik süresi:** [tarih]

## 4. Ödeme
- **Yöntem:** Banka havalesi / EFT veya lisanslı ödeme kuruluşu üzerinden gönderilen ödeme linki ile kartla ödeme. <!-- TODO(abi) N28 -->
- **Ödeme planı:** [peşin / avans + aşamalar — tutar ve tarihleriyle]
- Kart bilgileri yalnızca ödeme kuruluşunun sayfasında girilir; hizmet sağlayıcı tarafından görülmez ve saklanmaz.
<!-- if:installments -->
- **Taksit:** Taksit seçenekleri ve varsa vade farkı: [sağlayıcı koşullarına göre]. <!-- TODO(abi) N29 -->
<!-- /if:installments -->

## 5. İfa (uygulama) bilgileri
- **Uygulama adresi:** [adres]
- **Tahmini başlangıç ve süre:** [tarih / iş günü]
- Saha hazırlığı, erişim ve gerekli izinler (ör. yapı yönetimi) aksi yazılmadıkça alıcıya aittir. Bu nedenlerle veya mücbir sebeple doğan gecikmeler süreye eklenir.

## 6. Cayma hakkı
- **Süre:** Tüketici olarak, sözleşmenin kurulduğu günden itibaren **14 gün** içinde herhangi bir gerekçe göstermeden ve cezai şart ödemeden sözleşmeden cayabilirsiniz. <!-- TODO(hukuk) N30 -->
- **Nasıl kullanılır:** Cayma bildiriminizi süre dolmadan yazılı olarak veya kalıcı veri saklayıcısıyla (ör.<!-- if:email --> {{email}} adresine<!-- /if:email --> e-posta) iletmeniz yeterlidir. [İptal, İade ve Cayma Koşulları](/iptal-iade-cayma/) sayfasındaki örnek formu kullanabilirsiniz; kullanmak zorunlu değildir.
- **İade:** Cayma bildiriminiz bize ulaştıktan sonra en geç 14 gün içinde, tahsil edilen tüm ödemeler, ödemeyi yaptığınız yöntemle ve size ek masraf yüklenmeden iade edilir.

### Cayma hakkının kullanılamayacağı durumlar
Mesafeli Sözleşmeler Yönetmeliği md. 15 uyarınca aşağıdaki hâllerde cayma hakkı kullanılamaz:
- **Onayınızla başlanan hizmetler:** Cayma süresi dolmadan, **açık onayınızla** ifasına başlanan hizmetler (md. 15/1-ğ). Uygulamaya 14 günlük süre dolmadan başlanmasını isterseniz, bu talebiniz ayrıca yazılı olarak alınır ve başlangıçtan sonra cayma hakkınızın sona ereceği size önceden hatırlatılır.
- **Size özel hazırlanan mallar:** İstekleriniz veya kişisel ihtiyaçlarınız doğrultusunda, mekânınıza ve ölçülerinize göre özel olarak sipariş edilen, kesilen veya üretilen malzemeler (md. 15/1-c).

<!-- TODO(hukuk) N31 -->

## 7. Şikâyet ve itiraz
Şikâyetlerinizi yukarıdaki iletişim kanallarından iletebilirsiniz. Uyuşmazlık hâlinde, Ticaret Bakanlığınca ilan edilen parasal sınırlar dahilinde yerleşim yerinizdeki veya işlemin yapıldığı yerdeki **Tüketici Hakem Heyeti**'ne, sınırın üzerinde **Tüketici Mahkemesi**'ne başvurabilirsiniz (kanunda öngörülen hâllerde önce arabuluculuk).

## 8. Kişisel veriler
Kişisel verileriniz [KVKK Aydınlatma Metni](/kvkk/) kapsamında işlenir.

---

**Teyit**

Bu ön bilgilendirme formunu sözleşme kurulmadan önce okuduğumu, bir nüshasını kalıcı veri saklayıcısıyla aldığımı ve elektronik ortamda gerekli teyidi verdiğimi kabul ederim.

Alıcı: [ad soyad] · Tarih: [tarih] · Teklif no: [teklif ref]

<!-- TODO(hukuk) N32 -->
`,

  'iptal-iade-cayma': `Koşullar, **tüketici** (kişisel amaçla hizmet alan) ve **kurumsal** (ticari veya mesleki amaçla hizmet alan) müşteriler için farklıdır. Aşağıda önce tüketici haklarını, sonra kurumsal koşulları bulabilirsiniz. Kanundan doğan haklarınız bu sayfadaki hiçbir hükümle sınırlanmaz.

## A. Tüketici müşteriler

### 1. Cayma hakkı (14 gün)
Sözleşmenin kurulduğu günden itibaren **14 gün** içinde, gerekçe göstermeden ve cezai şart ödemeden sözleşmeden cayabilirsiniz. Bildirim için süre içinde yazılı olarak<!-- if:email --> veya e-postayla ({{email}})<!-- /if:email --> haber vermeniz yeterlidir. Aşağıdaki örnek formu kullanabilirsiniz.
<!-- TODO(hukuk) N33 -->

### 2. İade
Cayma bildiriminiz bize ulaştıktan sonra **en geç 14 gün içinde**, tahsil edilen tüm ödemeler, ödemeyi yaptığınız yöntemle (karta veya hesaba) ve **size herhangi bir masraf yüklenmeden** iade edilir. Kartla yapılan iadelerin hesabınıza yansıma süresi bankanıza göre değişebilir.
<!-- TODO(hukuk) N34 -->

### 3. Keşif randevuları
Bedeli önceden ödenmiş bir keşif randevusunu, hizmet verilmeden önce iptal ederseniz ödediğiniz bedel kesintisiz iade edilir. Randevunuzu en az **24 saat önce** iptal etmenizi veya ertelemenizi rica ederiz; bu, ekip planlamamız içindir ve cayma hakkınızı sınırlamaz.

Keşif sizin açık onayınızla, cayma süresi içinde yapılmışsa, bu hizmet tamamlandıktan sonra keşif bedeli için cayma hakkı kullanılamaz (md. 15/1-ğ).
<!-- TODO(hukuk) N35 -->
<!-- TODO(abi) N36 -->

### 4. Cayma hakkının kullanılamadığı durumlar
Mesafeli Sözleşmeler Yönetmeliği md. 15 uyarınca:
- **Onayınızla başlanan hizmetler (md. 15/1-ğ):** 14 günlük süre dolmadan, **açık onayınızla** uygulamasına başlanan hizmetlerde, başlangıçtan sonra cayma hakkı kullanılamaz. Bu onay sizden ayrıca ve yazılı olarak alınır; vermek zorunda değilsiniz. Onay vermezseniz uygulama cayma süresi dolduktan sonra başlar.
- **Size özel hazırlanan malzemeler (md. 15/1-c):** Mekânınıza, ölçülerinize ve teknik ihtiyaçlarınıza göre özel olarak sipariş edilen, kesilen veya üretilen malzemeler için cayma hakkı kullanılamaz. Bu tür bir siparişi vermeden önce sizi bilgilendirir ve onayınızı alırız.
<!-- TODO(hukuk) N37 -->

### 5. Cayma süresi dolduktan sonra iptal
Cayma süresi dolduktan sonra, uygulama başlamadan iptal etmek isterseniz bize yazılı olarak bildirin. Bu durumda:
- Henüz size özel malzeme siparişi verilmemiş ve saha uygulaması başlamamışsa, ödemeniz **14 gün içinde**, ödediğiniz yöntemle iade edilir. Bu aşamaya kadar fiilen yapılmış ve teklifte bedeli ayrıca gösterilmiş işler (ör. ücretli keşif, ölçüm, projelendirme) varsa, bunların bedeli düşülebilir.
- Size özel malzeme siparişi verilmişse, iade tutarı teklif formunda önceden yazılı olarak belirtilmiş esaslara göre hesaplanır; hesaplama size yazılı olarak bildirilir.
<!-- TODO(hukuk) N38 -->
<!-- TODO(abi) N39 -->

## B. Kurumsal müşteriler
Ticari veya mesleki amaçla hizmet alan müşterilere 6502 sayılı Kanun ve cayma hakkı uygulanmaz. İptal ve iade koşulları teklif formunda ve sözleşmede yazılı olarak belirlenir. Teklifte ayrıca belirtilmemişse:
- Uygulama başlamadan ve özel malzeme siparişi verilmeden yapılan yazılı iptallerde, fiilen yapılmış işlerin bedeli ile varsa ödeme kuruluşu işlem masrafı düşülerek kalan tutar **7 iş günü** içinde iade edilir.
- Özel malzeme siparişi verilmiş veya uygulama başlamışsa, o ana kadar yapılan iş ve tedarik edilen malzeme bedeli faturalanır.
<!-- TODO(hukuk) N40 -->

## C. Hizmet sağlayıcı kaynaklı iptal
Hizmeti teklif edilen şekilde yerine getiremeyeceğimizi öğrenirsek, durumu size gecikmeksizin bildirir ve tahsil edilen tutarı en geç 14 gün içinde masrafsız iade ederiz.

## D. Ayıplı hizmet
Teslim edilen işte bir sorun fark ederseniz bize yazılı olarak bildirin. Tüketici müşterilerin 6502 sayılı Kanun md. 15'ten doğan hakları (yeniden görülme, bedel indirimi, ücretsiz onarım, sözleşmeden dönme) saklıdır. Ayrıntılar: [Mesafeli Hizmet Sözleşmesi](/mesafeli-hizmet-sozlesmesi/) md. 10.

---

## Örnek cayma formu
*(Yalnızca sözleşmeden cayma hakkını kullanmak istediğinizde doldurup gönderiniz.)*

**Kime:** {{legalName}}, {{address}}<!-- if:email --> · {{email}}<!-- /if:email -->

Bu formla aşağıdaki hizmetin sunulmasına ilişkin sözleşmeden cayma hakkımı kullandığımı bildiririm.
- Teklif / sözleşme no: …
- Sözleşme tarihi: …
- Alıcının adı soyadı: …
- Alıcının adresi: …
- İadenin yapılacağı yöntem (kart / IBAN): …
- Tarih ve imza (kâğıt üzerinde gönderiliyorsa): …
`,

  'kvkk': `Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") md. 10 uyarınca, kişisel verilerinizin nasıl işlendiği hakkında sizi bilgilendirmek için hazırlanmıştır.

## 1. Veri sorumlusu
{{legalName}} (şahıs işletmesi)

{{address}}
Telefon: {{phone}}<!-- if:email --> · E-posta: {{email}}<!-- /if:email -->
<!-- TODO(hukuk) N41 -->

## 2. Hangi kişisel verileri işliyoruz?
| Kategori | Örnek |
|---|---|
| Kimlik | Ad, soyad; kurumsal müşterilerde unvan ve yetkili kişi |
| İletişim | Telefon, e-posta, adres |
| Proje ve talep bilgileri | Yapı/proje türü, sorunun kaynağı ve belirtileri, yaklaşık alan, il-ilçe veya uygulama adresi, sorunun tanımı |
| Görsel ve işitsel kayıtlar | Paylaştığınız fotoğraf, video veya ses kayıtları; keşif sırasında alınan saha fotoğrafları ve varsa ölçüm kayıtları |
| Müşteri işlem | Teklif, sözleşme, teslim tutanağı, yazışmalar, fatura bilgileri |
| Finans | Ödeme durumu ve tutarı, iade için IBAN. **Kart bilgileri tarafımızca işlenmez;** kart işlemlerini ödeme kuruluşu yürütür. |
<!-- if:leadApi -->| İşlem güvenliği | Form gönderimlerinde IP adresi, tarih-saat ve güvenlik kayıtları |<!-- /if:leadApi -->
<!-- if:deviceOnly -->| İşlem güvenliği | Barındırma sağlayıcısının tuttuğu erişim kayıtları (IP adresi, tarih-saat) |<!-- /if:deviceOnly -->

Fotoğraf ve videolarınızda sizin veya başkalarının yüzü, kişisel belgeleri ya da konum bilgisi bulunmamasına dikkat etmenizi rica ederiz. Özel nitelikli kişisel veri (sağlık vb.) talep etmiyoruz; lütfen paylaşmayın.
<!-- TODO(dev) N42 -->

## 3. Hangi amaçlarla işliyoruz?
- Talebinizi ve ön değerlendirmenizi almak, size dönüş yapmak
- Keşif, ölçüm ve teklif süreçlerini yürütmek
- Sözleşmeyi kurmak ve ifa etmek; uygulama, teslim ve satış sonrası destek
- Ödeme ve iade işlemlerini yürütmek, fatura düzenlemek
- Yasal yükümlülükleri (vergi, tüketici mevzuatı) yerine getirmek
- Olası uyuşmazlıklarda hakların tesisi ve korunması
- Web sitesi ve form güvenliğini sağlamak, kötüye kullanımı önlemek

Pazarlama amaçlı ileti göndermiyoruz. İleride gönderilecekse ayrıca onayınız alınır. <!-- TODO(abi) N43 -->

## 4. Hukuki sebepler (KVKK md. 5/2)
- **Sözleşmenin kurulması veya ifası (c):** talep, keşif, teklif, sözleşme, uygulama, ödeme
- **Hukuki yükümlülük (ç) ve kanunlarda açıkça öngörülme (a):** fatura ve muhasebe kayıtları, mesafeli sözleşme kayıtları
- **Hakkın tesisi, kullanılması veya korunması (e):** uyuşmazlık hâlinde delil olarak saklama
- **Meşru menfaat (f):** site güvenliği, kötüye kullanımın önlenmesi, hizmet kalitesinin iyileştirilmesi
- **Açık rıza (md. 5/1):** yalnızca yukarıdaki sebeplerin bulunmadığı hâllerde (ör. ileride pazarlama iletileri, proje fotoğraflarının referans olarak yayımlanması) ve ayrıca alınarak <!-- TODO(abi) N44 -->

## 5. Toplama yöntemi
Kişisel verileriniz; web sitesindeki ön değerlendirme formu, e-posta, telefon, WhatsApp, yerinde keşif ve sözleşme süreçleri aracılığıyla, kısmen otomatik (web formu) ve otomatik olmayan yollarla toplanır.

## 6. Kimlere aktarıyoruz?
Verileriniz yalnızca gerekli olduğu ölçüde şu alıcılara aktarılabilir:
- **Ödeme kuruluşları ve bankalar** (havale/EFT için bankalar): ödeme ve iade işlemleri <!-- TODO(abi) N45 -->
- **Mali müşavir / muhasebe hizmeti:** fatura ve yasal kayıtlar
- **Akredite ölçüm kuruluşları ve çözüm ortakları:** ölçüm veya uygulama gerektiren işlerde, yalnızca iş için gerekli bilgiler (ör. adres, ölçüm alanı, iletişim kişisi)
- **Barındırma ve teknik hizmet sağlayıcıları:** web sitesi, form ve e-posta altyapısı
- **Yetkili kamu kurum ve kuruluşları, yargı mercileri:** kanuni talep hâlinde

### Yurt dışına aktarım
<!-- if:leadApi -->Form ve müşteri kayıtlarını **Türkiye'deki** sunucularda saklarız. Ancak aşağıdaki durumlar yurt dışına aktarım içerebilir:<!-- /if:leadApi -->
<!-- if:deviceOnly -->Sitenin bu sürümünde form yanıtlarınız sunucumuza gönderilmez, kendi cihazınızda kalır. Aşağıdaki durumlar yurt dışına aktarım içerebilir:<!-- /if:deviceOnly -->
- **Site barındırma:** Site, GitHub Pages (GitHub, Inc., ABD) üzerinde yayınlanır. GitHub, ziyaretçilerin IP adresini güvenlik amacıyla kaydedebilir.
- **WhatsApp** ile bize yazmayı seçerseniz mesajlarınız WhatsApp (Meta) altyapısı üzerinden iletilir.
- **Harita**yı yüklemeyi seçerseniz Google'a bağlantı kurulur.
<!-- TODO(abi) N46 -->

<!-- TODO(hukuk) N47 -->

## 7. Ne kadar süre saklıyoruz?
Verileriniz, işlendikleri amaç için gerekli süre ve mevzuattaki saklama süreleri boyunca saklanır; süre sonunda silinir, yok edilir veya anonim hâle getirilir.
- Teklife dönüşmeyen talepler: hukuki inceleme sonrası belirlenecek <!-- TODO(hukuk/abi) N48 -->
- Sözleşme, ön bilgilendirme ve teyit kayıtları: en az 3 yıl (Mesafeli Sözleşmeler Yönetmeliği md. 18) <!-- TODO(hukuk) N49 -->
- Fatura ve muhasebe kayıtları: ilgili yılı izleyen yıldan itibaren 5 yıl (VUK md. 253); tacir sayılıyorsa 10 yıl (TTK md. 82) <!-- TODO(hukuk) N50 -->
- Güvenlik kayıtları: hukuki inceleme sonrası belirlenecek <!-- TODO(hukuk) N51 -->
- Tarayıcınızda tutulan form taslakları: en fazla 30 gün (bkz. [Çerez Politikası](/cerez-politikasi/))
<!-- TODO(hukuk) N52 -->

## 8. Haklarınız (KVKK md. 11)
Bize başvurarak:
- kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi talep etme,
- işlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme,
- yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme,
- eksik veya yanlış işlenmişse düzeltilmesini isteme,
- KVKK md. 7 şartları çerçevesinde silinmesini veya yok edilmesini isteme,
- düzeltme, silme ve yok etme işlemlerinin aktarıldığı üçüncü kişilere bildirilmesini isteme,
- münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonuç çıkmasına itiraz etme,
- kanuna aykırı işleme sebebiyle zarara uğramanız hâlinde zararın giderilmesini talep etme

haklarına sahipsiniz.

## 9. Nasıl başvurabilirsiniz?
Başvurunuzu Türkçe ve yazılı olarak; kimliğinizi doğrulayan bilgilerle birlikte
- yukarıdaki adrese elden veya posta yoluyla<!-- if:email -->,
- ya da sistemimizde kayıtlı e-posta adresinizden {{email}} adresine<!-- /if:email -->
<!-- TODO(abi) N53 -->

iletebilirsiniz. Başvurunuzu en geç **30 gün** içinde ücretsiz olarak sonuçlandırırız; işlemin ayrıca bir maliyet gerektirmesi hâlinde Kurulca belirlenen tarife uygulanabilir. Başvurunuz reddedilir, yanıt yetersiz bulunur veya süresinde yanıt verilmezse Kişisel Verileri Koruma Kurulu'na şikâyette bulunabilirsiniz (KVKK md. 14).

Bu sayfadaki **"Verilerimi bu cihazdan sil"** düğmesiyle tarayıcınızda tutulan form taslaklarını dilediğiniz an kendiniz silebilirsiniz; bu işlem bize ulaşmış talepleri silmez, onlar için yukarıdaki yolla başvurabilirsiniz.
`,

  'gizlilik': `Bu politika, <!-- if:domain -->**{{domain}}** adresindeki <!-- /if:domain -->ZARF Akustik web sitesini kullanırken hangi bilgilerin toplandığını, nerede tutulduğunu ve bunları nasıl koruduğumuzu sade bir dille anlatır. Kişisel verilerin işlenmesine ilişkin yasal ayrıntılar [KVKK Aydınlatma Metni](/kvkk/)'nde yer alır.

## 1. Siteyi yalnızca gezdiğinizde
Sayfaları gezmek için herhangi bir kişisel bilgi vermeniz gerekmez. Sitede reklam, sosyal medya izleme pikseli veya üçüncü taraf analiz aracı **kullanılmamaktadır**. <!-- TODO(dev) N54 -->
Site, GitHub Pages (GitHub, Inc., ABD) üzerinde yayınlanır. GitHub, güvenlik ve teknik nedenlerle erişim kayıtları (IP adresi, tarih-saat, istenen sayfa) tutabilir. <!-- TODO(dev/hukuk) N55 -->

## 2. Ön değerlendirme formunu doldurduğunuzda
- Formda yalnızca talebinizi değerlendirmek için gereken bilgileri isteriz. Zorunlu alanlar işaretlidir.
<!-- if:leadApi -->
- Gönderdiğiniz bilgiler ve dosyalar, **Türkiye'deki** sunucularımızda saklanır.
- Yüklediğiniz dosyalar türü ve içeriği kontrol edildikten ve zararlı yazılım taramasından geçtikten sonra kabul edilir.
- İletişim bilgileriniz ve açıklamanız veritabanında şifrelenerek saklanır; erişim yalnızca yetkili personelle sınırlıdır ve erişimler kayıt altına alınır.
<!-- /if:leadApi -->
<!-- if:deviceOnly -->
- Sitenin bu sürümünde form yanıtlarınız ve dosyalarınız sunucumuza **gönderilmez**. Formu tamamladığınızda yanıtlarınızın özeti yalnızca ekranınızda gösterilir.
- Talebiniz bize, özeti WhatsApp ile göndermeyi ya da bizi aramayı seçerseniz ulaşır; bu tercih size aittir. WhatsApp özetine ad, telefon, e-posta, açıklama ve dosyalarınız eklenmez.
<!-- /if:deviceOnly -->

## 3. Tarayıcınızda tutulan bilgiler
Formu yarıda bırakırsanız emeğiniz kaybolmasın diye cevaplarınız **yalnızca sizin tarayıcınızda** (cihazınızda) en fazla 30 gün tutulur. Taslak bize ulaşmaz ve formu tamamladığınızda silinir.
- Ortak bir alan adında yayın yapıldığı dönemde (geçici adres), ad, telefon, e-posta ve açıklama gibi kişisel alanlar ile eklediğiniz dosyalar tarayıcıda saklanmaz.
- [KVKK Aydınlatma Metni](/kvkk/) sayfasındaki **"Verilerimi bu cihazdan sil"** düğmesiyle bu taslakları dilediğiniz an silebilir, taslak kaydını kapatabilirsiniz.
- Ayrıntılar: [Çerez Politikası](/cerez-politikasi/).

## 4. İletişim kanalları
Telefon, e-posta veya WhatsApp ile bize ulaştığınızda paylaştığınız bilgiler, talebinize dönüş yapmak için kullanılır. WhatsApp kullanımı isteğe bağlıdır ve WhatsApp'ın kendi gizlilik koşullarına tabidir.

## 5. Ödemeler
Ödemeler, teklif onayından sonra gönderdiğimiz bir link aracılığıyla lisanslı ödeme kuruluşunun kendi sayfasında yapılır. **Kart bilgileriniz sitemizde girilmez; tarafımızca görülmez ve saklanmaz.** Biz yalnızca ödemenin tutarını ve sonucunu görürüz. <!-- TODO(abi) N56 -->
Size ödeme linkini yalnızca bilinen kanallarımızdan göndeririz. Şüpheli bir ödeme linki alırsanız ödeme yapmadan önce bizi arayın. Kart bilgilerinizi telefonla, e-postayla veya WhatsApp üzerinden istemeyiz.

<!-- if:paymentBadges -->
Kartla ödemeler, ödeme kuruluşunun SSL ile şifrelenen ödeme sayfasında alınır. <!-- TODO(abi) N57 -->
<!-- /if:paymentBadges -->

## 6. Üçüncü taraf içerikler
Harita gibi dış içerikler, siz **yüklemeyi seçene kadar** gösterilmez. Yüklediğinizde ilgili hizmet (ör. Google) kendi koşullarına göre veri işleyebilir. Sitedeki sosyal medya bağlantıları yalnızca birer bağlantıdır; tıklamadığınız sürece bu platformlara veri gönderilmez.

## 7. Güvenlik
Bilgilerinizi korumak için makul teknik ve idari önlemler alırız: şifreli bağlantı (HTTPS)<!-- if:leadApi -->, iletişim bilgilerinin veritabanında şifrelenmesi, erişim yetkilendirmesi ve kayıt, dosya taraması, kayıtlarda kişisel verilerin maskelenmesi<!-- /if:leadApi --> ve form verisinin en az düzeyde tutulması. Hiçbir sistem her riski ortadan kaldıramaz; olası bir güvenlik ihlalinde mevzuatın öngördüğü bildirimleri yaparız. <!-- TODO(dev) N58 -->

## 8. Çocuklar
Sitemiz 18 yaşından küçüklere yönelik değildir; bilerek çocuklara ait kişisel veri toplamayız.

## 9. Değişiklikler
Bu politikayı gerektiğinde güncelleriz. Güncel sürüm ve yürürlük tarihi bu sayfada yer alır.

## 10. İletişim
Sorularınız için: {{phone}}<!-- if:email --> · {{email}}<!-- /if:email -->
`,

  'cerez-politikasi': `<!-- TODO(dev) N59 -->

Bu sayfa, sitemizin cihazınızda hangi bilgileri sakladığını ve bunları nasıl kontrol edebileceğinizi açıklar.

## Kısaca
- ZARF Akustik sitesi **çerez kullanmaz**; reklam veya izleme amaçlı kayıt da tutmaz, üçüncü taraf analiz aracı yoktur. <!-- TODO(dev) N60 -->
- Tarayıcınızda yalnızca sitenin çalışması ve formunuzun kaybolmaması için gereken bilgiler tutulur.
- Harita gibi dış içerikler siz yüklemeyi seçene kadar çalışmaz.

## Çerez ve benzeri teknolojiler nedir?
Çerezler, ziyaret ettiğiniz sitenin tarayıcınıza kaydettiği küçük dosyalardır. Tarayıcı depolama alanları (localStorage, IndexedDB) ve çevrimdışı önbellek (service worker) de benzer şekilde cihazınızda bilgi saklar. Bu politika hepsini kapsar.

## Sitemizin kullandığı teknolojiler

| Ad / tür | Ne işe yarar? | Süre | Gerekçe |
|---|---|---|---|
| \`zarf:drafts-opt-out\` (localStorage) | "Taslak kaydetme" tercihinizi hatırlar | Siz değiştirene kadar | Zorunlu (tercihinizi uygulamak için) |
| \`zarf\` veritabanı (IndexedDB) | Ön değerlendirme formunu yarıda bırakırsanız cevaplarınızı (geçici adres dışında eklediğiniz dosyaları da) cihazınızda saklar; formu tamamladığınızda silinir | En fazla 30 gün | Talep ettiğiniz hizmet için gerekli <!-- TODO(hukuk) N61 --> |
| \`theme\` (localStorage) | Açık ya da koyu görünüm tercihinizi hatırlar | Siz değiştirene kadar | Tercihinizi uygulamak için |
| Çevrimdışı önbellek (service worker) | Sayfaların zayıf bağlantıda da açılması için site dosyalarını saklar; kişisel veri içermez | Site güncellenene kadar | Zorunlu / teknik |

Ortak bir alan adında yayın yapıldığı dönemde (geçici adres) ad, telefon, e-posta ve açıklama gibi kişisel alanlar ile eklediğiniz dosyalar tarayıcıda **saklanmaz**.

## Üçüncü taraf içerikler
| Hizmet | Ne zaman çalışır? | Not |
|---|---|---|
| Google Haritalar | Yalnızca **"Haritayı göster"** butonuna bastığınızda | Google kendi çerezlerini kullanabilir ve verileri yurt dışında işleyebilir. Ayrıntılar Google'ın gizlilik politikasındadır. |
| WhatsApp | Yalnızca WhatsApp butonuna bastığınızda uygulama/sayfa açılır | Sitemiz WhatsApp'a veri göndermez; mesajı siz gönderirsiniz. |

<!-- TODO(hukuk) N62 -->

## Tercihlerinizi nasıl yönetirsiniz?
- **"Verilerimi bu cihazdan sil":** [KVKK Aydınlatma Metni](/kvkk/) sayfasındaki bu düğmeyle cihazınızdaki taslakları silebilir, yanındaki seçenekle taslak kaydını kapatabilirsiniz.
- **Tarayıcı ayarları:** Tarayıcınızın ayarlarından çerezleri ve site verilerini silebilir veya engelleyebilirsiniz. Engellerseniz site çalışır, ancak form taslaklarınız kaydedilmez.

## Değişiklikler
İleride analiz veya başka bir çerez türü eklenirse, bu sayfa güncellenir ve zorunlu olmayan çerezler için **önceden onayınız** alınır.

Sorularınız için: [İletişim](/iletisim/)<!-- if:email --> · {{email}}<!-- /if:email -->
`,
};
