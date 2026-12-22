# Yayın rehberi: zarfakustik.com'a geçiş

> Site sahibi için sıralı adımlar. Kararlar: [ADR-0027](../adr/0027-launch-seo-and-local-visibility.md). Sağlayıcı ekranları 2026-12-22'de resmî belgelerden kontrol edildi (kaynaklar en altta). Ekranlar değişebilir: farklı bir şey görürseniz belgeye bakın.
> Alan adının boş olup olmadığı ve fiyatı **kontrol edilmedi**.

**Kalıcı adres:** `https://www.zarfakustik.com` (marka belgesi §1). `zarfakustik.com` yazan ziyaretçi otomatik olarak buraya gelir. Yalın adresi tercih ederseniz 6. adımda `www.` yazmayın. İkisinden biri seçilir ve sonra değiştirilmez.

## Özet

| # | Adım | Nerede | Ön koşul |
|---|---|---|---|
| 0 | `zarf/z0-rename` → `main` birleştirme | GitHub | Kararınız |
| 1 | Alan adını satın alma | Kayıt firması | – |
| 2 | Alan adını Cloudflare DNS'e alma | Cloudflare | 1 |
| 3 | Alan adını GitHub'a doğrulatma | GitHub + Cloudflare | 2 |
| 4 | DNS kayıtları | Cloudflare | 3 |
| 5 | Geçiş öncesi kontrol | – | 0, 4 |
| 6 | **Geçiş:** depo adı, `SITE_URL`, alan adı, yayın | GitHub | 5 |
| 7 | HTTPS ve kontrol | GitHub | 6 |
| 8 | `info@` e-postası | Posta sağlayıcısı | 2, avukat |
| 9 | Search Console | Google | 7 |
| 10 | Google İşletme Profili | Google | 7 |
| 11 | Sanal POS başvurusu | PayTR / Paynkolay | tercihen 7, 8 ve onaylı metinler |

**Kesinti:** 0–5. adımlar canlı siteyi bozmaz. 6. adımda site bozulur ve HTTPS sertifikası çıkana kadar düzgün açılmayabilir. Çoğunlukla kısa sürer, ama GitHub 24 saate kadar süre veriyor. Sertifika gelmeden adresi kimseyle paylaşmayın.

**Hesaplar:** hepsinde iki adımlı doğrulama açın, kurtarma kodlarını saklayın.

| Hesap | Sahibi |
|---|---|
| Kayıt firması, Cloudflare, posta, Google | İşletme sahibi; Burçin üye olarak davet edilir |
| GitHub | Burçin (`iskburcin`); site bu hesaba bağlıdır |

## 0. `main`'e birleştirme
Canlı site `main`'den yayınlanır. Bugün orada eski site var. Birleştirme CI'ı başlatır; `quality`, `build` ve `integration` işleri yeşilse yeni site yayına girer. Önce hukuki taslakların durumuna karar verin: taslaklar yayında görünür, ama arama motorlarına kapalıdır.

## 1. Alan adı
- `zarfakustik.com`'u **işletme sahibinin adına ve kendi hesabıyla** alın. Hesapta iki adımlı doğrulama ve otomatik yenileme açık olsun.
- Cloudflare Registrar kullanılabilir (*Domains → Register domains*). Oradan alınan alan adında Cloudflare DNS zorunludur, bu bizim planımıza uyar; 2. adım kendiliğinden tamamlanır. `.com` uzantısı ve fiyat arama ekranında görünür.
- Kayıt e-postasına gelen doğrulama bağlantısına tıklayın. Doğrulanmayan alan adı askıya alınır.

## 2. Cloudflare DNS (alan adı başka firmadan alındıysa)
1. Kayıt firmasında **DNSSEC açıksa önce kapatın.** Açık kalırsa alan adı erişilemez olabilir.
2. Cloudflare → *Domains → Onboard a domain* → `zarfakustik.com` → ücretsiz plan.
3. Verilen iki ad sunucusunu (nameserver) kayıt firmasında eskilerinin yerine birebir yazın.
4. Durumun **Active** olmasını bekleyin (24 saate kadar). Sonra *DNS → Settings* altından DNSSEC'i yeniden açın.

## 3. Alan adını GitHub'a doğrulatma
Başkasının alan adınızı kendi sitesine bağlamasını önler.
1. Profil resmi → *Settings* → *Pages* → **Add a domain** → `zarfakustik.com`.
2. Verilen TXT kaydını Cloudflare'e ekleyin. Adı `_github-pages-challenge-iskburcin`, değeri GitHub ekranında yazar.
3. **Verify**. Bu kaydı hiçbir zaman silmeyin.

## 4. DNS kayıtları (Cloudflare → DNS → Records)
GitHub, alan adının DNS'ten önce depoya bağlanmasını önerir; bunun nedeni alan adının başkasınca kapılmasıdır. 3. adımdaki doğrulama bunu önlediği için kayıtları şimdi açmak güvenlidir ve sertifikayı hızlandırır. **Doğrulama bitmeden bu adıma geçmeyin.**

| Tür | Ad | Değer | Proxy |
|---|---|---|---|
| CNAME | `www` | `iskburcin.github.io` | **DNS only** (gri bulut) |
| A | `@` | `185.199.108.153` | DNS only |
| A | `@` | `185.199.109.153` | DNS only |
| A | `@` | `185.199.110.153` | DNS only |
| A | `@` | `185.199.111.153` | DNS only |
| TXT | `@` | `v=spf1 -all` | – |
| TXT | `_dmarc` | `v=DMARC1; p=reject` | – |

- İki TXT kaydı, e-posta kurulana kadar kimsenin `@zarfakustik.com` adına posta göndermemesi içindir. Ödeme linki gönderecek bir işletmede sahte posta gerçek bir risktir. 8. adımda **değiştirilirler**, yanlarına ikincisi eklenmez.
- `www` değerine depo adını eklemeyin.
- `@` ve `www` için başka A, AAAA veya CNAME kaydı kalmasın; sertifikayı engeller. Kayıt firmasının "park" kayıtlarını silin.
- `*` (joker) kayıt açmayın. Bulut gri kalsın.

Kontrol (24 saati bulabilir):

```powershell
Resolve-DnsName www.zarfakustik.com
```

## 5. Geçiş öncesi kontrol
- [ ] `main`'deki son CI çalışması tamamen yeşil. Kırmızıysa geçişe başlamayın.
- [ ] Avukat, form taslağı metnini gördü. Kendi alan adında taslak, ad ve telefonla birlikte **ziyaretçinin kendi tarayıcısında** saklanır; `github.io`'da kişisel alanlar saklanmıyordu ([ADR-0005](../adr/0005-offline-drafts-and-service-worker.md)). Değişiklik geçişle birlikte kendiliğinden başlar.
- [ ] KVKK metni barındırmayı anlatıyor: site GitHub Pages'te, yurt dışında barındırılır ve GitHub ziyaretçi IP adreslerini kaydedebilir. Metinde bunun için bir `TODO` notu var.

## 6. Geçiş
Dört işi ara vermeden, sakin bir saatte yapın.

1. **Depo adı:** depo → *Settings* → **Repository name** → `zarf-akustik` → *Rename*. GitHub eski depo adresini yönlendirir ama `iskburcin.github.io/revion/` adresini yönlendirmez. `revion` adıyla yeni depo açmayın.
2. **Tek ayar:** depo → *Settings → Secrets and variables → Actions → Variables → New repository variable*. Ad: `SITE_URL`. Değer: `https://www.zarfakustik.com` (sonunda `/` olmadan). Varsa eski `BASE_PATH` değişkenini silin, artık okunmuyor.
3. **Alan adı:** depo → *Settings → Pages → Custom domain* → `www.zarfakustik.com` → **Save**.
4. **Yayın:** *Actions → CI → Run workflow → main*. *Re-run jobs* kullanmayın; eski depo adıyla çalışabilir.

Yayın bitince sayfalardaki bütün adresler (arama motoru etiketleri, site haritası, paylaşım görseli, yönlendirmeler) bu tek değerden üretilir. Değer yanlışsa yayın durur: *Actions* ekranında kırmızı adımı açıp hata metnini okuyun.

> **`CNAME` dosyası eklemeyin.** Site GitHub Actions ile yayınlandığı için GitHub dosyayı yok sayar. Gerekli olan, 4. adımdaki DNS kaydı ve buradaki *Custom domain* ayarıdır.

Bilgisayardaki kopyada:

```powershell
git remote set-url origin https://github.com/iskburcin/zarf-akustik.git
```

**Geri dönüş (adres):** `SITE_URL` değişkenini silin (`github.io` yazmayın), *Custom domain* → *Remove*, sonra *Run workflow*. Site, yayın bitince `iskburcin.github.io/zarf-akustik/` adresinde açılır. Gizli pencerede deneyin; tarayıcı eski yönlendirmeyi hatırlayabilir. Dönüş kalıcıysa `www` ve `@` kayıtlarını silin, doğrulama TXT'si kalsın.

**Geri dönüş (hatalı sürüm):** `main`'de birleştirmeyi `git revert` ile geri alın; CI eski sürümü yayınlar.

## 7. HTTPS ve kontrol
1. Depo → *Settings → Pages*: DNS denetimi yeşil olunca **Enforce HTTPS** kutusunu işaretleyin (açılması 24 saati bulabilir). Uzun süre açılmazsa alan adını *Remove* ile kaldırıp yeniden kaydedin.
2. Kontrol listesi:
   - [ ] `https://www.zarfakustik.com/` → `/tr/` sayfası açılıyor, kilit simgesi var
   - [ ] `http://` ve `www`'suz adres, `https://www.` adresine gidiyor
   - [ ] `https://www.zarfakustik.com/sitemap.xml` ve `/robots.txt` yeni adresi gösteriyor
   - [ ] Telefonda ön değerlendirme formu ve WhatsApp düğmesi çalışıyor
   - [ ] Eski `iskburcin.github.io/zarf-akustik/` adresi yeni siteye gidiyor (GitHub belgeleri bunu açıkça yazmıyor, deneyerek görün)
3. Alan adı canlı olunca site bilgisine eklenir: `packages/content/src/site.ts` içinde `company.domain: 'www.zarfakustik.com'`. Künyede ve hukuki sayfalarda görünür.

## 8. `info@zarfakustik.com`
**Önce KVKK:** [ADR-0003](../adr/0003-kvkk-data-residency.md) kişisel veri içeren postanın Türkiye'deki altyapıda tutulmasını ister. Müşteri yazışması kişisel veridir.

| Seçenek | Posta nerede | `info@` olarak gönderme |
|---|---|---|
| **Türkiye'de barındırılan posta kutusu (öneri)** | Türkiye; sağlayıcıdan yazılı teyit alın | ✅ |
| Google Workspace, Microsoft 365, Zoho | Yurt dışı | ✅ |
| Cloudflare Email Routing (ücretsiz yönlendirme) | Yurt dışından geçer, kendi kutunuza düşer | ❌ Yanıt kişisel adresinizden gider |

Yurt dışı seçilirse adres siteye konmadan önce avukat, KVKK metninin aktarım bölümünü günceller ve karar bir ADR'ye yazılır.

**Posta kutusu:** sağlayıcının MX, SPF ve DKIM kayıtlarını ekleyin. SPF ve DMARC'tan alan adı başına yalnızca birer kayıt olabilir, bu yüzden 4. adımdaki ikisini değiştirin. DMARC'ı `v=DMARC1; p=none; rua=mailto:info@zarfakustik.com` ile başlatın. 2–4 hafta sorunsuz geçince `p=quarantine`, sonra `p=reject` yapın.

**Yalnızca yönlendirme:** Cloudflare → *Compute → Email Service → Email Routing → Onboard Domain*. MX, SPF ve DKIM kayıtlarını kendisi ekler; önce 4. adımdaki SPF kaydını silin, `p=reject` kalsın. *Destination Addresses* altında kendi kutunuzu doğrulayın, *Routing Rules* altında `info` kuralını açın.

Adres çalışınca `packages/content/src/site.ts` içine `contact.email` eklenir. Footer, iletişim, künye, KVKK metni ve yapısal veri onu kendiliğinden gösterir.

## 9. Google Search Console
1. *Mülk ekle → Alan adı (Domain)* → `zarfakustik.com` (`www` ve `https` yazmadan).
2. Verilen TXT kaydını Cloudflare'de `@` adına ekleyin → *Doğrula*. Kaydı silmeyin.
3. *Site haritaları* → `https://www.zarfakustik.com/sitemap.xml`.
4. *URL denetimi* ile ana sayfa ve üç hizmet sayfası için dizine ekleme isteyin.

"Adres değişikliği" aracı burada **kullanılamaz**: araç yalnızca alan adı düzeyinde çalışır, `github.io/depo` gibi yol içeren adresleri taşımaz.

`/iletisim` ve `/hakkimizda` dahil 9 kurumsal sayfa, avukat onayına kadar Google'a kapalıdır. Yerel aramada iletişim sayfası önemlidir; onayda bu ikisine öncelik verin.

## 10. Google İşletme Profili
1. [business.google.com/create](https://business.google.com/create), işletme sahibinin hesabıyla.
2. **Ad:** yalnızca `ZARF Akustik`. "Bursa ses yalıtımı" gibi ek yazmayın, profil askıya alınabilir.
3. **Adres:** Karacabey ofisinde müşteri kabul ediliyorsa ve tabela varsa gösterin. Kabul edilmiyorsa **gizleyin**; yanlış beyan askıya alma nedenidir.
4. **Hizmet bölgesi:** en çok 20 bölge. Google, merkezden arabayla yaklaşık 2 saati aşmamanızı ister. Bursa ve yakın illeri ekleyin; Edirne ve Kırklareli bu sınırı aşabilir. Site metni tüm Marmara'yı yazmaya devam edebilir.
5. Tek profil açın, şehir başına ayrı profil açmayın.
6. Telefon ve adresi sitedekiyle birebir aynı yazın: `+90 542 456 54 82`.
7. **Çalışma saatleri:** sitede "Hafta içi 09:00–18:00" yazıyor ama bu bilgi onaylanmadı. Önce doğrulayın, sonra iki yere de aynısını girin.
8. **Doğrulama:** yöntemi Google seçer, çoğunlukla telefonla çekilen kesintisiz bir videodur: tabela veya sokak, ekipman, işletmenin size ait olduğunu gösteren bir belge. Vergi ve kimlik numarası görünmesin. İnceleme 5 iş gününü bulabilir. Profil doğrulanmadan aramada görünmez.

Profil bağlantısı ve tam harita konumu gelince `site.ts` içindeki `location.lat/lng` doldurulur; yapısal veriye kendiliğinden eklenir.

## 11. Sanal POS başvurusu
Kontrol listesi, sağlayıcıların istediği belgeler ve ödeme linki akışı: [`sanal-pos-basvuru.md`](sanal-pos-basvuru.md).

## Bilinmesi gerekenler
- **GitHub Pages şartları:** Pages, çevrim içi işletme veya e-ticaret için ücretsiz barındırma olarak kullanılamaz ve hassas işlem yapılamaz. Bu site bir tanıtım sitesidir, ödeme sağlayıcının sayfasında yapılır. Yine de sınır yoruma açıktır. Alternatif: aynı `out/` klasörü Cloudflare Pages'te veya Türkiye'deki sunucuda çalışır.
- **Sosyal hesaplar** hâlâ eski adı taşıyor. ZARF hesapları açılınca `site.ts` güncellenir ve yapısal veriye `sameAs` eklenir.

## Kaynaklar (2026-12-22)
- GitHub: [özel alan adı](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) · [alan adı doğrulama](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) · [HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) · [sınırlar](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [depo adı](https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository)
- Cloudflare: [DNS kurulumu](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/) · [Registrar](https://developers.cloudflare.com/registrar/get-started/register-domain/) · [Email Routing](https://developers.cloudflare.com/email-routing/get-started/enable-email-routing/) · [posta gönderme sınırı](https://developers.cloudflare.com/email-routing/postmaster/)
- Google: [mülk ekleme](https://support.google.com/webmasters/answer/34592) · [doğrulama](https://support.google.com/webmasters/answer/9008080) · [adres değişikliği](https://support.google.com/webmasters/answer/9370220) · [İşletme Profili](https://support.google.com/business/answer/10514137) · [ad ve adres kuralları](https://support.google.com/business/answer/3038177) · [hizmet bölgesi](https://support.google.com/business/answer/9157481) · [videoyla doğrulama](https://support.google.com/business/answer/14271705)
