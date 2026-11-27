# Revion — Client (Abi) İçin Netleştirme Soruları

> Amaç: Siteyi kodlamaya başlamadan önce iş tarafındaki belirsizlikleri kapatmak.
> Öncelik: 🔴 başlamadan önce şart · 🟡 tasarım aşamasında lazım · 🟢 sonra da olur
>
> Cevaplarken kısa yazman yeterli. Emin olmadığın yere "bilmiyorum / sen öner" yazabilirsin.

---

## 0. En Kritik Karar — Sitenin Ana Kapıları 🔴

İki mesajında iki farklı ayrım var:

| | 1. mesaj (kime hitap ediyoruz?) | 2. mesaj (sorun nerede?) |
|---|---|---|
| Kapı 1 | Ev Sahipleri (Bireysel) | Yaşam Alanları (Konut/Villa) |
| Kapı 2 | Müteahhit & Mimarlar (Proje) | Bina İçi Mekanik Sistemler (Ortak Alanlar) |
| Kapı 3 | Stüdyo & Endüstriyel | Endüstriyel Tesis & Mekanik Alanlar |

1. **Lobide hangi kapılar olacak?** Seçenekler:
   - (a) 1. mesajdaki 3 kapı (kitle bazlı)
   - (b) 2. mesajdaki 3 kapı (sorun bazlı)
   - (c) 4 kapı: Ev Sahibi · Site/Apartman Yönetimi · Müteahhit & Mimar · Stüdyo & Endüstriyel
   - (d) Önce "kimsiniz?" (kitle), içeride "sorununuz nerede?" (alan) — iki katmanlı
2. **"Bina içi mekanik" (asansör, hidrofor, kazan) talebini kim getirir?** Site yöneticisi mi, apartman sakini mi, müteahhit mi? Bu kişi hangi kapıdan girmeli?
3. **Stüdyo ile fabrika aynı kapıda mı kalsın?** Stüdyo sahibi (podcast, müzisyen) ile fabrika müdürü çok farklı kişiler.
4. Kapıyı yanlış seçen biri için **"emin değilim, bana yardım et"** diye 4. bir küçük seçenek olsun mu?
5. Kapı seçimi hatırlansın mı? (Kişi siteye tekrar geldiğinde doğrudan kendi bölümüne mi gitsin?)

---

## 1. Marka & Şirket Bilgileri 🔴

6. Logo hazır mı? (Vektör dosyası: SVG / AI / PDF.) Yoksa logo tasarımı da bizden mi?
7. Kurumsal renkler ve yazı tipi belli mi? Yoksa ben "premium/mühendislik" havasında öneri mi sunayım?
8. Slogan kesin "Binaların Fiziğini Değiştiriyoruz" mu, yoksa alternatifler mi düşünülecek?
9. "Revion" adı **marka olarak tescilli mi / tescil başvurusu yapıldı mı?** Şirket ünvanı ne? (Sitenin altına, KVKK metnine ve faturaya yazılacak.)
10. Şirket iletişim bilgileri: adres, telefon, WhatsApp hattı, e-posta, çalışma saatleri.
11. **Hizmet bölgesi:** Sadece bir şehir mi, Türkiye geneli mi, yurt dışı da var mı? (Formda il/ilçe seçimi ve "bölgenizde hizmet yok" uyarısı buna göre olacak.)
12. Paylaşabileceğimiz **referans projeler, müşteri logoları, sertifikalar, test raporları** var mı?
13. Kinetics, Mezzo gibi markalar **sadece ilham mı, yoksa tedarikçi/çözüm ortağımız mı?** Sitede logolarını kullanabilir miyiz?
14. Sitede "Hakkımızda / Ekibimiz" bölümü olsun mu? Ekip fotoğrafı ve özgeçmiş verilecek mi?

---

## 2. Dil Desteği 🔴

15. Hangi diller? (TR + EN kesin mi? Arapça / Almanca / Rusça var mı?) Arapça gelirse sağdan sola (RTL) tasarım gerekir.
16. Çevirileri kim yapacak? (Profesyonel çevirmen / sen / yapay zekâ taslağı + senin kontrolün)
17. Her içerik her dilde olmak zorunda mı? (Örn. blog sadece Türkçe, kurumsal sayfalar iki dilde olabilir.)
18. Yabancı dildeki ziyaretçi hangi kapıları görmeli? (Örn. yurt dışından ev sahibi gelmez ama endüstriyel müşteri gelebilir.)

---

## 3. Kapıların İçeriği 🟡

### 3.1 Ev Sahipleri
19. **Ekonomik ve Optimum paket** dışında paket var mı (örn. Premium)? Her paketin içinde ne var?
20. Paketlerin **fiyatı sitede görünecek mi?** (Tam fiyat / "…'den başlayan" / hiç gösterilmez, sadece teklif)
21. Her paket için **ortalama süre** (kaç gün) ve garanti süresi nedir?
22. "Temiz çalışma" vurgusu için **öncesi/sonrası fotoğraf veya video** var mı?
23. Ev sahibinin en sık yaşadığı sorunlar listesi: komşu duvarı, üst kat ayak sesi, tesisat sesi, sokak sesi, pencere… Eksik/fazla olan?

### 3.2 Müteahhit & Mimarlar
24. **m² birim fiyatı sitede yazacak mı**, yoksa "şeffaf m² fiyatı ile çalışırız" denip teklif mi istenecek?
25. Sitede bir **"m² hesaplayıcı"** olsun mu? (Yapı tipi + m² + sistem seçince yaklaşık maliyet çıkar.)
26. Betonarme / hafif çelik / ağır çelik için kaç farklı sistem var? Her birinin adı, katmanları, performans değerleri (dB, Rw, Ln,w gibi) paylaşılabilir mi?
27. İndirilebilir **teknik föy / detay çizimi / şartname (PDF, DWG)** olacak mı? İndirmek için e-posta bırakmak zorunlu olsun mu?
28. Müteahhide satış argümanı olarak "daire değeri %X artar" gibi **sayısal iddia/veri** kullanacak mıyız? Kaynağı var mı?

### 3.3 Stüdyo & Endüstriyel
29. Hangi çözümler listelenecek? (Oda içinde oda, yüzer döşeme, sismik takoz, yaylı askı, jeneratör odası, makine temeli, akustik panel…)
30. **Ölçüm / danışmanlık hizmeti** ayrı bir hizmet olarak satılıyor mu? Ücretli mi?
31. Hangi teknik içerikleri (formül, grafik, test sonucu, vaka analizi) yayınlamak istiyorsun? Bu "kitabını yazdık" içeriğini kim yazacak?

---

## 4. Keşif / Teklif Formu (Stepper) 🔴

### 4.1 Genel
32. **"Ön kayıt" ile "fiyat teklifi" farklı şeyler mi?** Farkı nedir? İkisi ayrı form mu olmalı?
33. Her kapının **kendi formu** mu olacak (önerim: evet), yoksa ortak bir form içinde dallanma mı?
34. Form sonunda kullanıcıya ne söz veriyoruz? (Örn. "24 saat içinde sizi arayacağız")
35. Formdan sonra **keşif randevusu için takvimden gün/saat seçtirelim mi?**
36. Keşif **ücretli mi ücretsiz mi?** Formda belirtilmeli mi?
37. Kullanıcı formu yarıda bırakırsa **kaldığı yerden devam edebilsin mi?** (Taslak kaydı)
38. Telefon numarasını **SMS kodu ile doğrulayalım mı?** (Sahte talepleri keser ama ek maliyet ve biraz sürtünme yaratır.)

### 4.2 Adımlar — her kapı için kontrol et, ekle/çıkar
**Ev sahibi formu (öneri):**
1. Hangi odadan şikayetçisiniz? (yatak odası, salon, çocuk odası…)
2. Ses nereden geliyor? (yan duvar, üst kat, alt kat, tesisat, dışarısı)
3. Ses türü — hava doğuşlu / darbe-titreşim / emin değilim (+ rehber notu)
4. Duvar/yapı tipi — tok-sert / boşluklu-hafif / emin değilim (+ "duvara vurun" ipucu)
5. Ne zaman oluyor? (gece, gündüz, sürekli)
6. Fotoğraf / video / **ses kaydı** yükleme
7. Konum (il/ilçe), daire m², bina yaşı
8. İletişim bilgileri + uygun arama saati + KVKK onayı

**Müteahhit formu (öneri):** proje adı/konumu, yapı tipi (betonarme/hafif çelik/ağır çelik), proje aşaması (çizim/kaba inşaat/ince iş), toplam m², daire sayısı, hedef performans, mimari proje yükleme (PDF/DWG), firma bilgileri ve vergi no, teslim tarihi.

**Mekanik/Endüstriyel formu (öneri):** kaynak tipi (asansör, hidrofor, kazan, jeneratör, makine), makine marka/model/devir, yapı tipi, mevcut dB ölçümü varsa değeri, hedef dB, çalışma saatleri, ölçüm raporu/fotoğraf/video yükleme, firma bilgileri.

39. Yukarıdaki adımlar doğru mu? Eksik veya gereksiz olan?
40. **Rehber notlarını (ses türü, duvar tipi ipuçları) kim yazacak?** Sen mi yazarsın, ben taslak çıkarıp sen mi düzeltirsin?
41. Rehber notlarında **kısa video veya animasyon** (örn. darbe sesi vs hava sesi) olsun mu? Bunlar hazır mı?
42. Kullanıcıya **telefonla dB ölçmesini** önerelim mi? (Ücretsiz uygulama + nasıl ölçeceği rehberi)
43. Hangi alanlar **zorunlu**? (Minimum: ad, telefon, il, sorun tipi?)

### 4.3 Dosya Yükleme
44. Hangi dosya türleri kabul edilsin? (Fotoğraf, video, ses kaydı, PDF, DWG/DXF, Excel)
45. Bir talepte en fazla kaç dosya ve toplam kaç MB? (Telefon videoları büyük olur; öneri: 10 dosya / dosya başı 200 MB)
46. Yüklenen dosyalar **ne kadar süre saklansın?** (Örn. iş bitince 2 yıl, iş olmadıysa 6 ay sonra silinsin)

---

## 5. Gelen Talepleri Yönetme (Admin Tarafı) 🟡

47. Talepleri **kimler** görecek? Kaç kişi? (Sen, satışçı, teknik ekip, keşif ekibi…)
48. Herkes her şeyi görsün mü, yoksa **rol bazlı** mı? (Örn. keşif ekibi sadece kendine atananları görür, yalnızca sen fiyat görürsün.)
49. Talep durumları ne olsun? Öneri: *Yeni → Arandı → Keşif Planlandı → Teklif Verildi → Kazanıldı / Kaybedildi*. Eksik/fazla?
50. Yeni talep gelince **bildirim nereye** gitsin? (E-posta / WhatsApp / SMS / Telegram) Kime?
51. Kullanıcıya otomatik **"talebiniz alındı" e-postası/SMS'i** gitsin mi?
52. Talepler **Excel'e aktarılabilsin mi?** Şu an kullandığınız bir CRM / muhasebe / teklif programı var mı? (Entegrasyon gerekir mi?)
53. Teklifi siteden mi hazırlayıp göndermek istersin (PDF teklif üretimi), yoksa bu dışarıda mı kalsın?

---

## 6. Admin Paneli — İçerik Yönetimi 🟡

54. Admin panelini **kim kullanacak**? Teknik bilgisi ne düzeyde?
55. Şunların hepsi panelden yönetilsin mi? İşaretle / ekle:
    - [ ] Kapılar ve kapı metinleri
    - [ ] Hizmet kategorileri ve alt kategoriler
    - [ ] Paketler ve fiyatlar
    - [ ] Form adımları ve seçenekleri (adım ekle/çıkar)
    - [ ] Rehber notları
    - [ ] Blog yazıları, kategoriler, etiketler
    - [ ] Referans projeler / galeri
    - [ ] SSS (Sıkça Sorulan Sorular)
    - [ ] İletişim bilgileri, sosyal medya linkleri
    - [ ] SEO başlıkları/açıklamaları
    - [ ] Menü ve footer
    - [ ] Çeviriler
56. İçerik yayınlanmadan önce **onay** gereksin mi? (Örn. yazar yazar, sen onaylarsın.)
57. Eski sürüme geri dönme (versiyon geçmişi) önemli mi?

---

## 7. Blog 🟡

58. Yayına çıkarken **kaç yazı** hazır olsun? İlk yazıları kim yazacak?
59. Önerdiğin konular dışında eklemek istediğin var mı? (Darbe vs hava sesi, duvar tipini anlama, asansör/hidrofor, çelik vs betonarme, endüstriyel gürültü)
60. Blog **kapılara göre ayrılsın mı?** (Ev sahibi blogu teknik yazıyı görmesin.)
61. Yorum özelliği olsun mu? (Spam ve moderasyon yükü getirir; önerim: hayır.)
62. Yazarlar isimle mi görünsün, "Revion Mühendislik Ekibi" mi?
63. Video içerik (YouTube) olacak mı?

---

## 8. Hukuki / KVKK 🔴

64. **KVKK aydınlatma metni, açık rıza metni, çerez politikası, gizlilik politikası** hazır mı? Avukat hazırlayacak mı, yoksa şablon mu kullanacağız?
65. Formdan gelen telefon/e-postaya **kampanya / bülten göndermek** isteyecek misin? (O zaman ayrı ticari ileti onayı ve İYS kaydı gerekir.)
66. Şirketin **VERBİS** kaydı var mı / gerekecek mi?
67. Müşteri fotoğraflarını/projelerini sitede referans olarak kullanmak için izin alınıyor mu?

---

## 9. Pazarlama, SEO, İletişim 🟡

68. Beğendiğin **3-5 site** (rakip olmak zorunda değil) ve neyini beğendiğin? Beğenmediğin siteler?
69. Rakipler kimler? Onlardan nasıl ayrışmak istiyoruz?
70. Hedef aramalar neler? (Örn. "ses yalıtımı İstanbul", "üst kat ayak sesi çözümü", "jeneratör odası ses yalıtımı")
71. Google Ads / Meta reklamı verilecek mi? (Takip kodları ve dönüşüm ölçümü kurulmalı.)
72. Google İşletme Profili var mı?
73. Sitede **WhatsApp butonu**, sabit telefon butonu, canlı destek / chatbot olsun mu?
74. Sosyal medya hesapları neler?
75. E-bülten (newsletter) olacak mı?

---

## 10. Görsel & Medya 🟡

76. Sitede kullanılacak **kendi fotoğraflarımız/videolarımız** var mı? Profesyonel çekim yapılacak mı?
77. Stok fotoğraf kullanmak sorun mu?
78. Kütle-yay-kütle, oda içinde oda gibi sistemleri anlatan **teknik illüstrasyon / 3D animasyon** isteniyor mu? Kim hazırlayacak?
79. Ana sayfada video arka plan / animasyon gibi "gösterişli" bir giriş istiyor musun, yoksa sade ve hızlı mı olsun?

---

## 11. Takvim, Bütçe, Öncelik 🔴

80. Hedef **yayın tarihi** var mı? Ona bağlı bir fuar, kampanya, iş var mı?
81. **İlk sürümde (MVP) olmazsa olmaz 3 şey** ne? Sonraya kalabilecekler ne?
82. Aylık **altyapı bütçesi** (sunucu, dosya depolama, e-posta, SMS) için bir üst sınır var mı?
83. Yayından sonra içerik girişini ve bakımı kim yapacak?

---

## 12. Gelecek Planları 🟢

84. İleride olabilecekler: müşteri paneli (talep takibi), online ödeme/kapora, bayi/uygulayıcı ağı, iş başvurusu, ürün satışı (e-ticaret)? Hangisi gündemde?
85. Mobil uygulama düşünülüyor mu?
