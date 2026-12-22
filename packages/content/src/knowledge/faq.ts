import type { FaqGroup, LocalizedString, SiteFaq } from '@zarf/schemas';
import { t } from '../helpers';

/**
 * The FAQ page `/sss/` (ZARF brief §6.8, ADR-0026): the 12 questions of the brief, in its
 * order inside three groups. Answers are conditional on purpose: no figures, no promised
 * result, and they say what the outcome depends on (brand doc §3).
 * `slug` is the permanent anchor (`/sss/#<slug>`); `article` is the longer read.
 */

export const faqGroupLabels: Record<FaqGroup, LocalizedString> = {
  expectations: t('Beklenti ve malzeme', 'Expectations and materials'),
  sources: t('Ses kaynağı ve iletim yolu', 'Source and transmission path'),
  process: t('Uygulama, süre ve fiyat', 'Installation, time and price'),
};

export const siteFaqs: SiteFaq[] = [
  {
    slug: 'ses-tamamen-kesilir-mi',
    group: 'expectations',
    question: t('Ses yalıtımı yaptırınca ses tamamen ortadan kalkar mı?', 'Does sound disappear completely after sound insulation?'),
    answer: t(
      'Hayır. Tam sessizlik vaat edilemez. Azalma; sesin türüne, yapıya, iletim yollarına ve uygulama kalitesine göre değişir. Amaç, rahatsız edici sesi projeye göre belirlenen hedef doğrultusunda azaltmaktır. Hedef, mevcut durum incelendikten ve gerekiyorsa ölçüldükten sonra belirlenir.',
      'No. Total silence cannot be promised. The reduction depends on the type of sound, the building, the transmission paths and the quality of the installation. The aim is to reduce the disturbing sound towards a target set for the project. The target is set after the existing situation has been inspected and, where needed, measured.',
    ),
    article: 'db-dba-dbc-farklari',
  },
  {
    slug: 'akustik-sunger-komsu-sesi',
    group: 'expectations',
    question: t('Akustik sünger komşu sesini engeller mi?', 'Does acoustic foam block noise from the neighbours?'),
    answer: t(
      'Tek başına hayır. Akustik sünger oda içindeki yansımaları ve yankıyı azaltır; stüdyo, ofis ve toplantı odasında doğru yerde işe yarar. Komşudan gelen sesi azaltmak ise kütle, sızdırmazlık ve ayrıştırma gerektirir. İki ihtiyaç bir arada varsa iki sistem birlikte tasarlanır.',
      'Not on its own. Acoustic foam reduces reflections and reverberation inside a room, and it is useful in the right place in studios, offices and meeting rooms. Reducing sound from the neighbours takes mass, airtightness and decoupling. If both are needed, the two systems are designed together.',
    ),
    article: 'akustik-sunger-ses-yalitimi-farki',
  },
  {
    slug: 'tek-duvar-yeterli-mi',
    group: 'expectations',
    question: t('Tek bir duvara yalıtım yaptırmak yeterli olur mu?', 'Is it enough to insulate a single wall?'),
    answer: t(
      'Ses ağırlıklı olarak o duvardan geçiyorsa yeterli olabilir. Ancak ses döşeme, tavan, yan duvarlar, şaft ya da kapı üzerinden de dolanıyorsa tek duvarın katkısı sınırlı kalır. Bu yüzden önce sesin hangi yollardan geldiği incelenir, kapsam buna göre belirlenir.',
      'It can be, if the sound passes mainly through that wall. But if it also travels round through the floor, ceiling, side walls, a shaft or the door, the contribution of one wall stays limited. That is why the paths are examined first and the scope follows from them.',
    ),
    article: 'ses-koprusu-dolayli-ses-iletimi',
  },
  {
    slug: 'yalitim-oda-yuksekligi-alani',
    group: 'expectations',
    question: t('Ses yalıtımı mekânın ölçülerini ne kadar etkiler?', 'How much does sound insulation affect the size of the room?'),
    answer: t(
      'Her sistem bir miktar kalınlık ekler: ayrık duvar alanı, yüzer şap ve ayrık tavan yüksekliği azaltır. Gereken kalınlık sesin türüne, hedefe ve yapıya bağlıdır; bas seslerde genellikle daha derin bir sistem gerekir. Keşifte mevcut ölçüler ve kotlar dikkate alınarak seçenekler karşılaştırılır.',
      'Every system adds some thickness: a decoupled wall reduces the floor area, a floating screed and a decoupled ceiling reduce the height. The thickness needed depends on the type of sound, the target and the building; bass usually needs a deeper system. The options are compared during the survey, based on the existing dimensions and levels.',
    ),
    article: 'kutle-yay-kutle-sistemi',
  },
  {
    slug: 'tas-yunu-ve-bariyer',
    group: 'expectations',
    question: t('Taş yünü ve bariyerli ürünler hangi durumlarda kullanılır?', 'When are stone wool and barrier products used?'),
    answer: t(
      'Taş yünü gözenekli bir yutucudur; çift katmanlı duvar ve tavanlarda boşluğu doldurarak rezonansı sönümler. Bariyer ise ağır ve esnek bir tabakadır, kütle ekler; duvar ve tavan sistemlerinde ya da boru ve kanal ceketlemede kullanılır. İkisi de bir sistemin parçasıdır. Tek başına duvara sabitlendiklerinde etkileri sınırlı kalabilir.',
      'Stone wool is a porous absorber; in double-layer walls and ceilings it fills the cavity and damps resonance. A barrier is a heavy, flexible sheet that adds mass; it is used in wall and ceiling systems and in pipe and duct lagging. Both are parts of a system. Fixed to a wall on their own, their effect may be limited.',
    ),
    article: 'kutle-yay-kutle-sistemi',
  },
  {
    slug: 'darbe-sesi-nasil-azaltilir',
    group: 'sources',
    question: t('Üst kattan gelen darbe sesi nasıl azaltılır?', 'How can impact sound from the floor above be reduced?'),
    answer: t(
      'En etkili yaklaşım genellikle darbeyi üst katta, yapıya girmeden elastik bir katmanla karşılamaktır. Üst kata erişim yoksa alt katta elastik askılı bir tavan değerlendirilir. Titreşim duvarlardan da indiği için tavanın katkısı yapıya göre değişir. Hangi çözümün uygun olduğu döşeme tipine, tavan yüksekliğine ve erişime bağlıdır.',
      'The most effective approach is usually to catch the impact upstairs with an elastic layer, before it enters the structure. Without access upstairs, a ceiling on elastic hangers is considered below. Because vibration also runs down the walls, how much the ceiling helps varies with the building. The right solution depends on the slab type, the ceiling height and the access.',
    ),
    article: 'ust-kattan-gelen-darbe-sesi',
  },
  {
    slug: 'hidrofor-titresimi-ust-katlar',
    group: 'sources',
    question: t('Hidrofor ve pompa kaynaklı titreşim üst katlara nasıl iletilir?', 'How does vibration from booster pumps reach the upper floors?'),
    answer: t(
      'Titreşim pompadan kaideye, borulara ve boru askılarına, oradan döşeme, kolon ve duvarlara geçer; üst katlarda yüzeyleri titreştirerek yeniden sese dönüşür. Bu nedenle yalnızca pompanın altına takoz koymak yeterli olmayabilir. Kaide, esnek bağlantı, askı ve duvar geçişleri birlikte değerlendirilir.',
      'Vibration passes from the pump to its base, the pipes and the pipe hangers, and from there into slabs, columns and walls; upstairs it makes surfaces vibrate and turns back into sound. So placing mounts under the pump alone may not be enough. Base, flexible connections, hangers and wall penetrations are assessed together.',
    ),
    article: 'hidrofor-pompa-dairesi-titresim-gurultu',
  },
  {
    slug: 'muzik-ve-bas-gurultusu',
    group: 'sources',
    question: t(
      'Ticari işletmelerde müzik ve bas kaynaklı gürültü nasıl değerlendirilir?',
      'How is noise from music and bass assessed in commercial premises?',
    ),
    answer: t(
      'Önce müziğin seviyesi, frekans içeriği, çalışma saatleri ve komşu mahaller belirlenir. Bas sesler için yalnızca dBA değeri yanıltıcı olabilir; frekans bandı ölçümüne de bakılır. Çözüm; hoparlör yerleşimi ve titreşim ayrıştırmasından tavan, duvar ve döşeme sistemlerine kadar değişir. İşletmenin tabi olduğu gürültü mevzuatı ayrıca kontrol edilir.',
      'First the music level, its frequency content, the opening hours and the neighbouring rooms are established. For bass, a dBA value alone can mislead, so frequency band measurements are considered too. Solutions range from speaker placement and vibration isolation to ceiling, wall and floor systems. The noise regulations that apply to the business are checked separately.',
    ),
    article: 'db-dba-dbc-farklari',
  },
  {
    slug: 'uretim-devam-ederken',
    group: 'process',
    question: t(
      'Üretim devam ederken makine ve boru izolasyonu yapılabilir mi?',
      'Can machines and pipes be isolated while production continues?',
    ),
    answer: t(
      'İşin bir bölümü çoğu zaman yapılabilir; örneğin erişilebilir hatlarda ceketleme ya da ön imalat. Makinenin kaldırılması, boru bağlantısının sökülmesi veya sıcak yüzeyde çalışma ise planlı duruş gerektirebilir. Sıralama; iş güvenliği kuralları, vardiya düzeni ve bakım takvimiyle birlikte hazırlanır.',
      'Part of the work often can, for example lagging on accessible lines or prefabrication. Lifting a machine, opening a pipe connection or working on hot surfaces may need a planned shutdown. The sequence is prepared together with the safety rules, the shifts and the maintenance schedule.',
    ),
    article: 'boru-tesisatinda-titresim-ve-ses',
  },
  {
    slug: 'uygulama-suresi-tasinma',
    group: 'process',
    question: t('Uygulama süresi ve çalışma koşulları nasıl belirlenir?', 'How are the duration and working conditions determined?'),
    answer: t(
      'Süre; alanın büyüklüğüne, sisteme, kuruma gerektiren katmanlara ve çalışma saatlerine bağlıdır. Bazı işler kullanılan mekânda bölüm bölüm yapılabilir, döşeme sökümü gibi işler alanın boşaltılmasını gerektirir. Net program, keşif ve sistem seçiminden sonra verilir.',
      'The duration depends on the size of the area, the system, layers that need drying time and the permitted working hours. Some work can be done section by section in a space that stays in use; work such as removing a floor needs the area to be cleared. A definite schedule is given after the survey and the choice of system.',
    ),
  },
  {
    slug: 'fiyat-nasil-belirlenir',
    group: 'process',
    question: t('Ses yalıtımı fiyatları neden projeye göre değişir?', 'Why do sound insulation prices vary from project to project?'),
    answer: t(
      'Aynı metrekare için gereken sistem; sesin türüne, hedefe, yapı tipine, mevcut detaylara ve uygulama koşullarına göre farklılaşır. İletim yolları incelenmeden verilen birim fiyat, eksik ya da gereksiz iş içerebilir. Bu nedenle teklif, kapsam netleştikten sonra hazırlanır.',
      'For the same area, the system needed differs with the type of sound, the target, the building type, the existing details and the working conditions. A unit price given without examining the transmission paths may include too little or unnecessary work. That is why the quotation is prepared once the scope is clear.',
    ),
  },
  {
    slug: 'surec-nasil-isler',
    group: 'process',
    question: t('Ölçüm, projelendirme ve uygulama süreci nasıl işler?', 'How does the process of measurement, design and installation work?'),
    answer: t(
      'Süreç ön değerlendirmeyle başlar: sorunun nerede ve ne zaman yaşandığı, biliyorsanız yapı tipi ve birkaç fotoğraf ilk aşama için yeterlidir. Gerekirse yerinde keşif ve ölçüm yapılır; akredite ölçüm gerekiyorsa bu kapsamda akredite bir kuruluşla çalışılır. Ardından sistem detayları, teknik şartname ve mahal listesi hazırlanır, uygulama yürütülür ve işin kapsamına uygun kontrol yapılır.',
      'It starts with a preliminary assessment: where and when the problem occurs, the building type if you know it, and a few photos are enough for the first step. Where needed, a site survey and measurement follow; if an accredited measurement is required, we work with a body accredited for that scope. Then the system details, technical specification and room schedule are prepared, the installation is carried out, and a check that suits the scope is made.',
    ),
    article: 'akredite-akustik-olcum-sureci',
  },
];
