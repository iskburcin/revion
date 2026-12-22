import type { ServiceArea } from '@zarf/schemas';
import { t } from './helpers';

/**
 * Where ZARF works (brand doc §1) and how the distance changes the work. One page, no city
 * pages (brand doc §7, ADR-0027). Only the confirmed scope: no travel fee, visiting day or
 * response time is stated.
 */
export const serviceArea: ServiceArea = {
  levels: [
    {
      id: 'base',
      title: t('Karacabey ve Bursa', 'Karacabey and Bursa'),
      scope: t('Yerinde keşif ve uygulama', 'On-site survey and installation'),
      body: t(
        'Merkezimiz Karacabey’de. Bursa genelinde konutlar, ticari mekânlar, binaların mekanik odaları ve sanayi tesisleri için yerinde keşif ve uygulama yapıyoruz.',
        'We are based in Karacabey. Across Bursa province we carry out surveys and installation for homes, commercial spaces, building plant rooms and industrial facilities.',
      ),
    },
    {
      id: 'region',
      title: t('Marmara Bölgesi', 'Marmara region'),
      scope: t('Yerinde keşif ve uygulama', 'On-site survey and installation'),
      body: t(
        'Bölgedeki diğer illerde de keşif ve uygulama yapıyoruz. İş uzaktan ön değerlendirmeyle başlar. Bursa dışındaki keşiflerde ulaşım koşulları, ön değerlendirmeden sonra ve keşiften önce yazılı olarak bildirilir.',
        'We also carry out surveys and installation in the other provinces of the region. The work starts with a remote preliminary assessment. For surveys outside Bursa, the travel terms are shared in writing after the assessment and before the survey.',
      ),
    },
    {
      id: 'national',
      title: t('Türkiye geneli', 'Across Türkiye'),
      scope: t('Büyük ölçekli endüstriyel projeler', 'Large industrial projects'),
      body: t(
        'Marmara dışında yalnızca büyük ölçekli ve kapsamı uygun endüstriyel projelerde çalışıyoruz. Kapsamın uygun olup olmadığını ön değerlendirmede birlikte netleştiririz.',
        'Outside Marmara we work only on large industrial projects of suitable scope. We clarify together, in the preliminary assessment, whether the scope is suitable.',
      ),
    },
  ],
  // The provinces of the Marmara region.
  provinces: ['Bursa', 'Balıkesir', 'Bilecik', 'Çanakkale', 'Edirne', 'İstanbul', 'Kırklareli', 'Kocaeli', 'Sakarya', 'Tekirdağ', 'Yalova'],
  remote: [
    t('Sesin ne zaman, nerede ve nasıl duyulduğu', 'When, where and how the noise is noticed'),
    t('Fotoğraf, video ve varsa plan üzerinden ilk inceleme', 'A first look at photos, videos and drawings, if you have them'),
    t('Olası kaynak ve iletim yolları', 'The likely source and transmission paths'),
    t('Yerinde keşif gerekip gerekmediği', 'Whether an on-site survey is needed'),
  ],
  onSite: [
    t('Ses köprüleri, tesisat geçişleri ve birleşim detayları', 'Sound bridges, service penetrations and junction details'),
    t('Taşıyıcı sistem ve mevcut duvar, tavan, döşeme katmanları', 'The structural system and the existing wall, ceiling and floor layers'),
    t('Ekipmanın kaidesi, askıları ve boru bağlantıları', 'Equipment bases, hangers and pipe connections'),
    t('Sistemin sığacağı yükseklik, kalınlık ve montaj erişimi', 'The height, thickness and access available for the system'),
  ],
  prepare: [
    {
      title: t('Kısa bir kayıt', 'A short recording'),
      body: t(
        'Sesin duyulduğu odada çekilmiş bir video. Fikir verir, ölçümün yerini tutmaz. Kişilerin göründüğü ya da konuşmaların anlaşıldığı kayıtları göndermeyin.',
        'A video made in the room where the noise is heard. It gives an idea; it does not replace a measurement. Please do not send recordings that show people or contain intelligible speech.',
      ),
    },
    {
      title: t('Saat ve sıklık', 'Time and frequency'),
      body: t(
        'Sesin hangi saatlerde ve neyle birlikte başladığı: hidrofor, asansör, üst kattaki yürüyüş ya da müzik gibi.',
        'When the noise starts and what it starts with, such as a booster pump, a lift, footsteps upstairs or music.',
      ),
    },
    {
      title: t('Ekipman etiketi', 'Equipment nameplate'),
      body: t(
        'Makine dairesi ve tesislerde cihaz etiketinin fotoğrafı. Ağırlık ve devir bilgisi izolatör seçiminde kullanılır.',
        'For plant rooms and facilities, a photo of the nameplate. Weight and speed are used to select isolators.',
      ),
    },
    {
      title: t('Plan veya kesit', 'A plan or section'),
      body: t(
        'Varsa mimari plan, kesit ya da elle çizilmiş bir kroki. Tavan yüksekliğini de not edin.',
        'An architectural plan or section if you have one, or a hand sketch. Please note the ceiling height too.',
      ),
    },
  ],
};
