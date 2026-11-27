# Revion — Mühendis (Altyapı & Teknoloji) Soruları

> Her sorunun yanında **önerim** var. Katılıyorsan "✔" yazman yeterli; farklı düşünüyorsan kendi tercihini yaz.
> "Sana bırakıyorum" dediğin yerde önerimle ilerlerim.
> Öncelik: 🔴 başlamadan önce şart · 🟡 backend aşamasından önce lazım · 🟢 sonra da olur

---

## 0. Önerdiğim Mimari (Özet)

```
revion/  (pnpm + Turborepo monorepo)
├── apps/
│   ├── web/        Next.js (App Router) — public site, 1. aşamada static export → GitHub Pages
│   ├── cms/        Payload CMS (admin paneli + API) — 2. aşama
│   └── worker/     Arka plan işleri (virüs tarama, görsel işleme, bildirim) — 2. aşama
├── packages/
│   ├── ui/         Ortak bileşenler (Tailwind + shadcn/ui), tema token'ları
│   ├── i18n/       Çeviri altyapısı ve sözlükler
│   ├── schemas/    Zod şemaları (form doğrulama: frontend + backend aynı kural → DRY)
│   ├── logger/     Ortak yapılandırılmış loglama (pino)
│   ├── config/     ESLint, TypeScript, Tailwind ortak ayarları
│   └── storage/    Dosya depolama soyutlaması (S3 uyumlu, sağlayıcıdan bağımsız)
├── infra/          Docker, docker-compose, deploy betikleri
└── docs/           Mimari kararlar (ADR), kurulum, API dokümanı
```

**Neden Payload CMS?** Admin panelini sıfırdan yazmak yerine: kategori, blog, form tanımları, çok dilli içerik, rol/izin, medya yükleme, versiyon geçmişi hazır gelir. Next.js ile aynı dilde (TypeScript), açık kaynak, kendi sunucumuzda çalışır, PostgreSQL + S3 destekler. Böylece emeği asıl farkı yaratan yere (stepper form, kapı akışı) harcarız.

**Dosya akışı (ölçeklenebilirlik için):**
Tarayıcı → backend'den kısa ömürlü **presigned URL** alır → dosyayı **doğrudan object storage'a** yükler (sunucu yorulmaz) → `quarantine/` klasörüne düşer → worker **tür kontrolü (magic bytes) + virüs taraması + EXIF/konum temizleme + küçük boyut üretimi** yapar → temizse `clean/` klasörüne taşınır ve DB'ye kaydedilir. Müşteri dosyaları **asla public olmaz**; admin sadece süreli imzalı linkle görür.

1. 🔴 Bu genel mimariye katılıyor musun? (Alternatif: backend'i NestJS ile ayrı yazmak + kendi admin panelimiz → daha esnek ama 2-3 kat daha fazla iş.)

---

## 1. Hesaplar & Sahiplik 🔴

2. GitHub reposu **kimin hesabında** olacak? Kişisel mi, bir **Organization** (örn. `revion`) mu? → *Önerim: Organization; sahiplik şirkette kalır, ileride ekip eklemek kolay.*
3. Repo **public mi private mi?** → *Not: Ücretsiz planda GitHub Pages için private repo kullanılamaz (Pro/Team gerekir). Önerim: kod private, 1. aşamada GitHub Pro veya site için Cloudflare Pages.*
4. Domain, sunucu, Cloudflare, e-posta hesapları **kimin adına / kimin kartıyla** açılacak? Erişimleri kimler paylaşacak? → *Önerim: şirket adına; sen + abin admin; şifreler bir şifre yöneticisinde (Bitwarden vb.), 2FA zorunlu.*

---

## 2. Domain & DNS 🔴

5. Domain alındı mı? Hangisi? (`revion.com.tr`, `revion.com`, `revionakustik.com`…) → *Önerim: `.com.tr` + `.com` ikisini de al, biri diğerine yönlensin.*
6. DNS'i nerede yöneteceğiz? → *Önerim: **Cloudflare** (ücretsiz: DNS, CDN, DDoS koruması, SSL, WAF, Turnstile).*
7. GitHub Pages aşamasında **özel domain** bağlanacak mı, yoksa `kullanici.github.io/revion` adresi ile mi demo yapılacak? → *Önerim: demo için `github.io` yeterli; domain gerçek yayında bağlanır (base path değişimini baştan konfigürasyona alırım).*
8. Alt alan adları: `www`, `admin.` (panel), `api.`, `cdn.`/`files.`, `staging.` → *Önerim: bu yapı.*
9. Kurumsal e-posta (`info@revion…`) için ne kullanılacak? → *Önerim: Google Workspace veya Zoho Mail; SPF/DKIM/DMARC kayıtlarını ben kurarım.*

---

## 3. Hosting & Sunucu 🟡

10. Hangi modeli tercih edersin?
    - (a) **Kendi VPS'imiz** (Hetzner / DigitalOcean) + Docker + **Coolify** (kendi kendine Vercel benzeri panel) → ucuz (~10-25 €/ay), tam kontrol, bakım bizde.
    - (b) **Yönetilen servisler** (Vercel + Neon/Supabase Postgres + R2) → bakım az, trafik artınca pahalanır.
    - (c) Türkiye'deki bir sağlayıcı (Turhost, Natro, Türk Telekom bulut vb.)
    → *Önerim: (a). KVKK sorusu (aşağıda) Türkiye'yi zorunlu kılarsa (c).*
11. 🔴 **KVKK & veri yeri:** Kişisel veriler (ad, telefon, adres, ev fotoğrafı) yurt dışındaki sunucuda tutulabilir mi? KVKK'da yurt dışı aktarım için **standart sözleşme + Kurul'a bildirim** gerekiyor. → *Önerim: Bunu bir avukata/KVKK danışmanına sor. Yurt dışı olacaksa AB bölgesi (Almanya/Finlandiya) seç; değilse kişisel verileri Türkiye'deki sunucuda tut. Mimari, depolama sağlayıcısından bağımsız olacak şekilde kurulacak — sonradan taşımak kolay olur.*
12. Ortamlar: **local → staging → production** üçü yeterli mi? → *Önerim: evet. Her PR için otomatik "preview" ortamı da 1. aşamada GitHub Pages / Cloudflare Pages ile bedava.*
13. Trafik beklentisi? (Aylık ziyaretçi, aylık form sayısı, ortalama dosya boyutu) → *Tahmin yoksa: ilk yıl <50k ziyaret/ay, <1000 form/ay varsayarım; mimari 100 katına kadar yatay büyüyebilir.*

---

## 4. Teknoloji Seçimleri 🔴

| # | Konu | Önerim | Senin tercihin |
|---|---|---|---|
| 14 | Dil | TypeScript (her yerde, `strict`) | |
| 15 | Paket yöneticisi / monorepo | pnpm + Turborepo | |
| 16 | Frontend | Next.js 15+ (App Router), React | |
| 17 | Stil | Tailwind CSS + shadcn/ui (Radix) | |
| 18 | Dark/Light tema | `next-themes` + CSS değişkenleri (sistem tercihini de algılar) | |
| 19 | Çoklu dil | `next-intl`, URL'de dil (`/tr/...`, `/en/...`), SEO için `hreflang` | |
| 20 | Form & stepper | React Hook Form + Zod (şemalar `packages/schemas`'ta ortak) | |
| 21 | Animasyon | Framer Motion (ölçülü) | |
| 22 | CMS / Admin | Payload CMS 3 | |
| 23 | Veritabanı | PostgreSQL 16 | |
| 24 | ORM | Payload'un kendi Postgres adaptörü (Drizzle tabanlı) | |
| 25 | Kuyruk / arka plan işleri | Redis + BullMQ (veya Payload Jobs) | |
| 26 | Test | Vitest (birim), Testing Library, Playwright (E2E), axe (erişilebilirlik) | |
| 27 | Kod kalitesi | ESLint, Prettier, Husky + lint-staged, Conventional Commits, commitlint | |

28. Bilmediğin / kullanmak istemediğin bir teknoloji var mı? Bakımı sen yapacağın için **senin rahat olduğun stack** önemli. Bildiğin dil/framework'ler neler?

---

## 5. Dosya Altyapısı (Ölçeklenebilirlik) 🔴

29. Object storage sağlayıcısı? → *Önerim: **Cloudflare R2** (S3 uyumlu, **çıkış/indirme ücreti yok**, 10 GB ücretsiz). Alternatif: Hetzner Object Storage, AWS S3, Türkiye zorunluysa yerel S3 uyumlu sağlayıcı veya kendi MinIO'muz.*
30. İki ayrı bucket mı? → *Önerim: evet.* `revion-public` (blog/site görselleri, CDN'den herkese açık) ve `revion-private` (müşteri yüklemeleri, sadece imzalı link).
31. Görsel optimizasyonu: yüklenen görseller WebP/AVIF'e çevrilip birkaç boyutta saklansın mı? → *Önerim: evet (sharp ile worker'da); site görselleri CDN üzerinden.*
32. Video yüklemeleri: olduğu gibi mi saklansın, sıkıştırılsın mı (ffmpeg)? → *Önerim: 1. aşamada olduğu gibi + küçük önizleme karesi; gerekirse sonra sıkıştırma.*
33. Büyük dosyalar için **parçalı (multipart) ve kaldığı yerden devam eden** yükleme gerekli mi? → *Önerim: evet, 100 MB üstü için (mobil bağlantıda kopma çok olur). Uppy + S3 multipart.*
34. Virüs taraması: ClamAV (kendi sunucuda, ücretsiz) yeterli mi? → *Önerim: evet.*
35. Saklama/silme politikası otomatik uygulansın mı (örn. 6 ay sonra kaybedilen taleplerin dosyaları silinsin)? → *Önerim: evet, bucket lifecycle kuralı + günlük iş. Süreyi abin + KVKK belirleyecek.*
36. Yedekleme: dosyalar ikinci bir bölgeye/sağlayıcıya kopyalansın mı? → *Önerim: haftalık, şifreli, farklı sağlayıcıya.*

---

## 6. Güvenlik 🔴

37. Bot / spam koruması? → *Önerim: **Cloudflare Turnstile** (Google reCAPTCHA'ya göre gizlilik dostu ve ücretsiz) + IP/telefon bazlı rate limit + honeypot alanı.*
38. Admin paneli girişinde **2FA zorunlu** olsun mu? → *Önerim: evet (TOTP). İsteğe bağlı: admin paneli sadece belirli IP'lerden / Cloudflare Access arkasından erişilebilir.*
39. Hassas alanlar (telefon, adres) DB'de **alan bazında şifrelensin mi?** → *Önerim: evet (uygulama seviyesinde AES-256-GCM); disk şifreleme zaten sağlayıcıda.*
40. Güvenlik başlıkları (CSP, HSTS vb.), bağımlılık taraması (Dependabot / `pnpm audit`), kod taraması (CodeQL), gizli anahtar taraması (gitleaks) CI'da zorunlu olsun mu? → *Önerim: evet.*
41. Gizli anahtarlar (API key, DB şifresi) nerede tutulacak? → *Önerim: GitHub Actions Secrets + sunucuda `.env` dosyası (repo'ya asla girmez); ileride Doppler/Infisical.*
42. Admin işlemleri için **denetim kaydı (audit log)** — kim, ne zaman, hangi talebi görüntüledi/değiştirdi? → *Önerim: evet, KVKK açısından da önemli.*
43. Yayın öncesi bir **penetrasyon testi / OWASP ZAP taraması** yapalım mı? → *Önerim: otomatik ZAP taraması CI'da; ücretli pentest isteğe bağlı.*

---

## 7. Loglama & İzleme 🔴

44. Log altyapısı? → *Önerim:* yapılandırılmış JSON log (**pino**), her istekte `requestId`/`correlationId`, kişisel veriler loglarda **maskelenir**.
45. Logları nerede toplayalım? → *Önerim:* **Grafana + Loki** (kendi sunucuda, ücretsiz) veya Better Stack / Axiom (ücretsiz katman).
46. Hata takibi? → *Önerim:* **Sentry** (frontend + backend, ücretsiz katman yeterli) veya kendi sunucumuzda GlitchTip.
47. Uptime izleme ve uyarı? → *Önerim:* Uptime Kuma (kendi sunucuda) veya Better Stack; uyarılar Telegram/e-posta ile sana gelsin.
48. Log saklama süresi? → *Önerim:* uygulama logları 30 gün, audit log 2 yıl (KVKK danışmanı onaylasın).
49. Ziyaretçi analitiği? → *Önerim:* çerez gerektirmeyen **Plausible / Umami** (KVKK açısından rahat). Reklam verilecekse ayrıca GA4 + Meta Pixel, çerez onayı ile.

---

## 8. Docker & CI/CD 🟡

50. Docker: her uygulama için ayrı image, local geliştirmede `docker compose` (Postgres, Redis, MinIO, ClamAV, Mailpit) — uygun mu? → *Önerim: evet; tek komutla (`pnpm dev`) tüm ortam ayağa kalkar.*
51. CI: **GitHub Actions** — her PR'da: lint → type-check → birim test → build → E2E (Playwright) → güvenlik taraması. Uygun mu? → *Önerim: evet; Turborepo cache ile sadece değişen paketler test edilir.*
52. CD akışı? → *Önerim:* `main` dalına merge → staging'e otomatik deploy; **etiket (tag/release) → production** (manuel onaylı). 1. aşamada `main` → GitHub Pages.
53. Branch stratejisi? → *Önerim:* trunk-based (kısa ömürlü feature branch + PR + zorunlu review + yeşil CI olmadan merge yok).
54. Container registry? → *Önerim:* GitHub Container Registry (ghcr.io).
55. Sürümleme ve değişiklik günlüğü? → *Önerim:* Changesets ile otomatik CHANGELOG.
56. DB migration'ları deploy sırasında otomatik mi çalışsın? → *Önerim:* evet, önce staging'de; geri alınabilir migration kuralı.

---

## 9. Yedekleme & Felaket Kurtarma 🟡

57. DB yedeği sıklığı? → *Önerim:* günlük tam yedek + 7 gün PITR (anlık geri dönüş), şifreli, farklı sağlayıcıda; **ayda bir geri yükleme testi**.
58. Kabul edilebilir veri kaybı / kesinti süresi (RPO/RTO)? → *Önerim:* RPO 24 saat, RTO 4 saat (kurumsal tanıtım + form sitesi için yeterli).

---

## 10. Dış Servisler 🟡

59. İşlem e-postaları ("talebiniz alındı", admin bildirimi) için servis? → *Önerim:* **Resend** veya Amazon SES; şablonlar React Email ile.
60. SMS (doğrulama kodu / bildirim) gerekirse? → *Önerim:* Türkiye için Netgsm / İleti Merkezi (yerli, İYS uyumlu).
61. WhatsApp bildirimi istenirse? → *Önerim:* WhatsApp Business Cloud API (Meta onayı gerekir) — 2. aşama; başlangıçta Telegram bot bildirimi bedava ve kolay.
62. Harita / adres seçimi? → *Önerim:* il/ilçe listesi yerel veri; haritaya gerek yoksa Google Maps maliyetinden kaçın.

---

## 11. Performans, SEO, Erişilebilirlik 🟡

63. Hedef: Lighthouse 95+ (performans, SEO, erişilebilirlik) ve **WCAG 2.2 AA** — uygun mu? → *Önerim: evet, CI'da Lighthouse CI ile bütçe kontrolü.*
64. SEO: otomatik sitemap, robots, `hreflang`, Open Graph görselleri, yapılandırılmış veri (LocalBusiness, Article, FAQ) — uygun mu? → *Önerim: evet.*
65. Tarayıcı desteği: son 2 sürüm modern tarayıcılar + iOS Safari yeterli mi? → *Önerim: evet.*

---

## 12. Aşamalandırma 🔴

66. Önerdiğim yol haritası uygun mu?
    - **Faz 1 — UI (GitHub Pages):** Monorepo iskeleti, tasarım sistemi, dark/light, TR/EN, lobi + kapı sayfaları, blog (içerik şimdilik dosyalardan/MDX), stepper formlar (doğrulama çalışır, gönderim sahte/"mock" servis ile), CI + testler + dokümantasyon.
    - **Faz 2 — Backend:** Payload CMS + Postgres, admin paneli, gerçek form gönderimi, dosya yükleme hattı, bildirimler, loglama/izleme, Docker + staging.
    - **Faz 3 — Yayın:** Domain, production, KVKK metinleri, analitik, yedekleme, güvenlik taraması.
    - **Faz 4 — Geliştirme:** randevu takvimi, m² hesaplayıcı, CRM/Excel entegrasyonu, müşteri paneli.
67. Faz 1'de içerikler admin'den gelmeyeceği için **içerik modelini şimdiden CMS'e uygun tasarlayıp** (aynı tipler/şemalar) Faz 2'de sadece veri kaynağını değiştirmek — uygun mu? → *Önerim: evet (adapter/repository deseni → SRP & DIP).*

---

## 13. Çalışma Şekli 🟢

68. Dokümantasyon nerede? → *Önerim:* repo içinde `docs/` (Markdown) + her önemli karar için **ADR** (Architecture Decision Record) + her paketin kendi README'si.
69. Test kapsama hedefi? → *Önerim:* iş mantığı ve şemalarda %90+, genel %80; kritik akışlar (stepper, yükleme) için E2E zorunlu.
70. Kod review: AI ajanları (Security, DevOps, Backend, Frontend, Tester) PR'ları inceleyecek; son onay sende mi olsun? → *Önerim: evet, `main`'e merge senin onayınla.*
71. Aylık altyapı bütçesi üst sınırın? → *Önerdiğim kurulumla tahmini:* VPS ~15 €, R2 ~0-5 $, domain ~yıllık 15-30 $, e-posta 0-6 $/kullanıcı, Sentry/izleme 0 → **aylık ~20-40 €.**
