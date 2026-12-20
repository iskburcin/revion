import { LEGAL_TODO_MARKER, type LegalPageInput, type LegalPageSlug } from '@zarf/schemas';
import { t } from './helpers';

/**
 * Corporate and legal pages (brand doc §5.9, §6; plan §4 site map, Ç4; ADR-0021).
 * All nine start as drafts with a placeholder body: the real texts are written in Z7 and
 * go live only after a lawyer approves them (Z-S5). Phase 2: CMS collection `legal-pages`.
 */

interface Draft {
  readonly slug: LegalPageSlug;
  readonly kind: LegalPageInput['kind'];
  readonly title: LegalPageInput['title'];
  /** What the final text must cover (internal checklist for Z7, not legal advice). */
  readonly covers: string;
}

const drafts: readonly Draft[] = [
  {
    slug: 'hakkimizda',
    kind: 'corporate',
    title: t('Hakkımızda ve Firma Künyesi', 'About us and company details'),
    covers: 'unvan, faaliyet tanımı, vergi dairesi + VKN, açık adres, telefon, e-posta, hizmet bölgesi',
  },
  {
    slug: 'iletisim',
    kind: 'corporate',
    title: t('İletişim', 'Contact'),
    covers: 'adres, telefon/WhatsApp, e-posta, çalışma saatleri, harita (tıkla-yükle)',
  },
  {
    slug: 'hizmet-ve-odeme-sureci',
    kind: 'legal',
    title: t('Hizmet ve Ödeme Süreci', 'Service and payment process'),
    covers: 'keşif → teklif → onay → linkle ödeme → uygulama; fiyatın projeye özel olması; kart verisinin sitede alınmaması',
  },
  {
    slug: 'mesafeli-hizmet-sozlesmesi',
    kind: 'legal',
    title: t('Mesafeli Hizmet Sözleşmesi', 'Distance service contract'),
    covers: '6502 sayılı Kanun ve Mesafeli Sözleşmeler Yönetmeliği; taraflar, hizmet, bedel, ifa, cayma',
  },
  {
    slug: 'on-bilgilendirme-formu',
    kind: 'legal',
    title: t('Ön Bilgilendirme Formu', 'Pre-contract information form'),
    covers: 'Mesafeli Sözleşmeler Yönetmeliği kapsamındaki ön bilgiler',
  },
  {
    slug: 'iptal-iade-cayma',
    kind: 'legal',
    title: t('İptal, İade ve Cayma Koşulları', 'Cancellation, refund and withdrawal'),
    covers: 'cayma hakkı ve istisnaları (koşulsuz genel hüküm yok), iade süreci',
  },
  {
    slug: 'kvkk',
    kind: 'legal',
    title: t('KVKK Aydınlatma Metni', 'Privacy notice (KVKK)'),
    covers: '6698 sayılı KVKK md. 10; veri sorumlusu, amaçlar, aktarım, haklar, başvuru yolu',
  },
  {
    slug: 'gizlilik',
    kind: 'legal',
    title: t('Gizlilik Politikası', 'Privacy policy'),
    covers: 'sitede işlenen veriler, saklama süreleri, Türkiye’de barındırma, güvenlik',
  },
  {
    slug: 'cerez-politikasi',
    kind: 'legal',
    title: t('Çerez Politikası', 'Cookie policy'),
    covers: 'kullanılan çerezler/yerel depolama, amaç, süre, tercih yönetimi',
  },
];

const placeholder = (covers: string) =>
  t(
    `${LEGAL_TODO_MARKER}: Bu metin taslaktır ve avukat onayından önce yayımlanmaz. Kapsam: ${covers}.`,
    `${LEGAL_TODO_MARKER}: This text is a draft and is not published before a lawyer approves it.`,
  );

export const legalPages: LegalPageInput[] = drafts.map((draft, order) => ({
  slug: draft.slug,
  kind: draft.kind,
  title: draft.title,
  version: '0.1',
  effectiveDate: null,
  body: placeholder(draft.covers),
  reviewStatus: 'draft',
  order,
}));
