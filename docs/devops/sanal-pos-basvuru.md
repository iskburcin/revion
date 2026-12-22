# Sanal POS (PayTR / Paynkolay) başvuru hazırlığı

> Bu, genel bir hazırlık listesidir. Başvurudan önce sağlayıcının **güncel** koşullarını kendi sayfasından veya temsilcisinden doğrulayın. Kararlar: [ADR-0024](../adr/0024-corporate-legal-pages-and-payment-links.md). Marka kuralları: [`docs/brand/zarf-akustik.md`](../brand/zarf-akustik.md) §6.

**Temel kural:** Sitede kart bilgisi hiçbir zaman alınmaz. Ödeme yalnızca sağlayıcının kendi sayfasında, teklif onayından sonra gönderilen "Linkle Ödeme" bağlantısıyla yapılır.

## Kontrol listesi

| # | Madde | Durum | Nerede / kalan iş |
|---|---|---|---|
| 1 | Kendi alan adı + geçerli HTTPS (github.io adresiyle başvurmayın) | ⏳ Açık | Site hazır (Z8). Satın alma ve bağlama: [`yayin-rehberi.md`](yayin-rehberi.md) 1–7. adımlar |
| 2 | Firma künyesi: unvan, vergi dairesi, **VKN**, açık adres, telefon, alan adlı e-posta | 🟡 Kısmen | `/hakkimizda` künyesi ve footer firma bloğu hazır. **VKN** (Z-S1) ve `info@` e-postası (Z-S3/Z8) ([rehber](yayin-rehberi.md) 8. adım) gelince site ayarlarından girilir; ikisi de girildiği anda künyede ve footer'da görünür. |
| 3 | Hizmet tanımı ve süreç sayfası (fiyatın neden projeye özel olduğu) | ✅ Taslak | `/hizmet-ve-odeme-sureci` |
| 4 | Mesafeli Hizmet Sözleşmesi + Ön Bilgilendirme Formu (avukat onaylı) | 🟡 Taslak | `/mesafeli-hizmet-sozlesmesi`, `/on-bilgilendirme-formu`. **Avukat onayı bekleniyor** (Z-S5). |
| 5 | İptal, İade ve Cayma Koşulları (6502 + Mesafeli Sözleşmeler Yönetmeliği) | 🟡 Taslak | `/iptal-iade-cayma` (örnek cayma formu dahil). Avukat onayı bekleniyor. |
| 6 | KVKK, Gizlilik, Çerez politikası | 🟡 Taslak | `/kvkk`, `/gizlilik`, `/cerez-politikasi`. Avukat onayı bekleniyor. |
| 7 | İletişim sayfası ve her sayfadan erişilebilen footer linkleri | ✅ | `/iletisim`; footer'daki "Kurumsal" sütununda 9 sayfanın tamamı var |
| 8 | Ödeme linki kayıtları (panel) | ✅ | Yönetim → Talepler → **Ödeme linkleri**. Yalnızca owner ve sales erişir. Kart verisi tutulmaz. |
| 9 | Onaydan sonra rozet ve taksit metnini sözleşmedeki gerçek koşullarla açmak | ⏳ Sonra | Önce sayfalardaki bayraklı cümleleri sözleşmeye göre güncelleyin, sonra CMS'te Site ayarları → Bayraklar → `payments.badgesEnabled` (ve gerekiyorsa `installmentsEnabled`) |

## Sağlayıcılar ne istiyor?
Resmî sayfalarından, 2026-12-22. Kesin belge listesini başvurudan sonra temsilci bildirir.

| | PayTR | Paynkolay (şahıs şirketi) |
|---|---|---|
| Belgeler | Genel liste: vergi levhası, imza sirküleri, kimlik, ikametgâh, işletmeye ait IBAN. Şahıs işletmesi için ayrı liste yayınlanmamış. | Kimlik fotokopisi, güncel vergi levhası, işletmeye ait IBAN, varsa imza beyannamesi |
| Linkle ödeme için web sitesi | Şart değil | Şart değil |
| Web sitesi varsa | Koşul yayınlanmamış | HTTPS, mesafeli satış sözleşmesi, iptal/iade, gizlilik, KVKK, açık unvan + VKN + iletişim onayı hızlandırıyor |
| Süre (kendi beyanı) | Belgeler tamamlanınca 2 saat, mesai içinde | Süre verilmiyor |
| Başvuru | [Ön başvuru formu](https://www.paytr.com/uye-isyeri-olun) → belgeler → teklif | [Şahıs şirketi sayfası](https://paynkolay.com.tr/sahis-sirketi-sanal-pos) → belgeler → site kontrolü → açılış |

**Sonuç:** "Linkle Ödeme" için site zorunlu değil. Acele varsa başvuru alan adını beklemeden yapılabilir. Yine de kendi alan adı, künye ve onaylı metinlerle başvurmak incelemeyi kolaylaştırır.

**Temsilciye sorun:** şahıs işletmesinden imza sirküleri mi, beyannamesi mi isteniyor · linkle ödeme yetkisi ayrıca mı açılıyor (PayTR geliştirici sayfası böyle diyor) · komisyon, bloke süresi ve taksit koşulları yazılı teklifte ne · link adresleri hangi alan adında (`PAYMENT_PROVIDER_HOSTS` için).

Kaynaklar: [PayTR SSS](https://www.paytr.com/) · [PayTR Linkle Ödeme](https://www.paytr.com/linkle-odeme) · [PayTR geliştirici SSS](https://dev.paytr.com/sikca-sorulan-sorular) · [Paynkolay link](https://paynkolay.com.tr/linkten-odeme)

## Taslak sayfalar nasıl görünür?
- Sayfanın üstünde "Taslak — hukuki inceleme bekleniyor" notu bulunur.
- Arama motorlarına kapalıdır (`noindex`) ve site haritasında yer almaz.
- Avukat onayından sonra panelde sayfa "Avukat onaylı" yapılır ve yürürlük tarihi girilir. İçinde `TODO` notu kalan bir metin onaylanamaz.

## Ödeme linki iş akışı (faz 1, elle)
1. Teklif onaylanır. Tüketici müşteriye önce Ön Bilgilendirme Formu ve sözleşme gönderilir.
2. Link, sağlayıcının panelinde, teklif tutarıyla oluşturulur.
3. Panelde yeni bir "Ödeme linki" kaydı açılır: teklif referansı, talep, tutar, sağlayıcı, linkin adresi. Durum: **Taslak**.
4. Link müşteriye yalnızca bilinen kanallardan gönderilir. Kayıt **Gönderildi** yapılır. Bundan sonra tutar ve link değiştirilemez: hata varsa link iptal edilir ve yeni kayıt açılır.
5. Ödeme sağlayıcının panelinde görüldüğünde owner kaydı **Ödendi** yapar.

Sağlayıcının link adresleri yalnızca tanımlı alan adlarında kabul edilir (`PAYMENT_PROVIDER_HOSTS`, `packages/schemas/src/payment-link.ts`). İlk gerçek linkten önce bu listeyi sağlayıcının panelindeki gerçek link adresiyle karşılaştırın (`TODO(abi Z-S4)`).

## Kalan işler (özet)
- **Yayın rehberi (site sahibi):** alan adı, HTTPS ve `info@` e-postası. Ardından site ayarlarında e-posta ve alan adı girilir.
- **Z-S1:** VKN, vergi levhasındaki unvanın birebir yazımı, sicil/MERSIS bilgisi.
- **Z-S4:** sağlayıcı seçimi (PayTR / Paynkolay), taksit ve vade farkı koşulları, link alan adları.
- **Z-S5:** 9 metnin avukat incelemesi. Hukuki sorular metinlerdeki `TODO(hukuk)` notlarında.
- **Z-S9:** İngilizce sürüm yayınlanacaksa çeviri onaylı Türkçe metinden yapılır.
