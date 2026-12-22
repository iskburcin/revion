import type { KnowledgeTopic } from '@zarf/schemas';
import { t } from '../helpers';

/**
 * Where each of the 35 questions of the first knowledge centre (ADR-0015) is answered now
 * (ADR-0026): a section of an article (`/bilgi-merkezi/<article>/#<slug>`) or an entry of the
 * FAQ (`/sss/#<faq>`). The slugs are public anchors and the keys used by the "?" glossary, the
 * door pages and the pre-assessment form, so keep them stable; move an answer by changing its
 * target here. The build fails if a target section or FAQ entry does not exist.
 */
export const knowledgeTopics: KnowledgeTopic[] = [
  { slug: 'yapisal-titresim', question: t('Yapısal titreşim nedir?', 'What is structure-borne vibration?'), article: 'hidrofor-pompa-dairesi-titresim-gurultu' },
  { slug: 'celik-karkas-ses-sorunu', question: t('Ağır çelik karkas yapılarda sorun nerede çıkar?', 'Where do problems arise in heavy steel frame buildings?'), article: 'hidrofor-pompa-dairesi-titresim-gurultu' },
  { slug: 'takoz-nasil-calisir', question: t('Takoz nasıl çalışır?', 'How does an anti-vibration mount work?'), article: 'makine-kaidesi-yayli-izolator-secimi' },
  { slug: 'elastomerik-yayli-takoz-farki', question: t('Elastomerik takoz ile yaylı takoz arasındaki fark nedir?', 'What is the difference between elastomeric and spring mounts?'), article: 'makine-kaidesi-yayli-izolator-secimi' },
  { slug: 'dogal-frekans', question: t('Doğal frekans nedir?', 'What is natural frequency?'), article: 'makine-kaidesi-yayli-izolator-secimi' },
  { slug: 'havadan-ses-darbe-sesi-farki', question: t('Havadan gelen ses ile darbe sesi arasındaki fark nedir?', 'What is the difference between airborne sound and impact sound?'), article: 'ust-kattan-gelen-darbe-sesi' },
  { slug: 'ayak-sesi-nasil-azaltilir', question: t('Ayak sesi neden geçer, nasıl azaltılır?', 'Why do footsteps carry through, and how can they be reduced?'), article: 'ust-kattan-gelen-darbe-sesi' },
  { slug: 'betonarme-ses-duyulur', question: t('Betonarme yapıda neden hâlâ ses duyulur?', 'Why can sound still be heard in a reinforced concrete building?'), article: 'ust-kattan-gelen-darbe-sesi' },
  { slug: 'kutle-yay-kutle', question: t('Kütle-yay-kütle nedir?', 'What is mass-spring-mass?'), article: 'kutle-yay-kutle-sistemi' },
  { slug: 'kutle-yasasi', question: t('Kütle yasası nedir?', 'What is the mass law?'), article: 'kutle-yay-kutle-sistemi' },
  { slug: 'rezonans-bosluk-rezonansi', question: t('Rezonans ve boşluk rezonansı nedir?', 'What are resonance and cavity resonance?'), article: 'kutle-yay-kutle-sistemi' },
  { slug: 'bosluga-mineral-yun', question: t('Boşluğa mineral yün koymak neden önemli?', 'Why does putting mineral wool in the cavity matter?'), article: 'kutle-yay-kutle-sistemi' },
  { slug: 'cift-kat-alcipan', question: t('Alçıpanı çift kat yapmak yeterli mi?', 'Is a double layer of plasterboard enough?'), article: 'kutle-yay-kutle-sistemi' },
  { slug: 'dusuk-frekans-bas-sesler', question: t('Düşük frekanslı (bas) sesler neden daha zor yalıtılır?', 'Why are low-frequency (bass) sounds harder to insulate?'), article: 'kutle-yay-kutle-sistemi' },
  { slug: 'hafif-celik-ses-yalitimi', question: t('Hafif çelik yapıda ses yalıtımı neden daha zordur?', 'Why is sound insulation harder in light steel buildings?'), article: 'kutle-yay-kutle-sistemi' },
  { slug: 'gazbeton-tugla-farki', question: t('Gazbeton ve tuğla arasında yalıtım farkı var mı?', 'Is there an insulation difference between AAC and brick?'), article: 'kutle-yay-kutle-sistemi' },
  { slug: 'ses-yalitimi-ses-emilimi-farki', question: t('Ses yalıtımı ile ses emilimi (akustik düzenleme) aynı şey mi?', 'Are sound insulation and sound absorption (room acoustics) the same thing?'), article: 'akustik-sunger-ses-yalitimi-farki' },
  { slug: 'yanki-suresi', question: t('Yankı süresi nedir, ölçümde neden önemlidir?', 'What is reverberation time, and why does it matter in measurement?'), article: 'akustik-sunger-ses-yalitimi-farki' },
  { slug: 'yuzer-doseme-nedir', question: t('Yüzer döşeme nedir?', 'What is a floating floor?'), article: 'yuzer-doseme-nasil-calisir' },
  { slug: 'sap-alti-yuzer-zemin', question: t('Şap altı yüzer zemin nedir?', 'What is a floating screed floor?'), article: 'yuzer-doseme-nasil-calisir' },
  { slug: 'yuzer-sap-yuzer-parke-farki', question: t('Yüzer şap ile yüzer parke aynı şey mi?', 'Is a floating screed the same as a floating parquet?'), article: 'yuzer-doseme-nasil-calisir' },
  { slug: 'kenar-bandi', question: t('Kenar bandı neden önemlidir?', 'Why does the edge strip matter?'), article: 'yuzer-doseme-nasil-calisir' },
  { slug: 'ses-koprusu', question: t('Ses köprüsü nedir?', 'What is a sound bridge?'), article: 'ses-koprusu-dolayli-ses-iletimi' },
  { slug: 'kapi-pencere-havalandirma-zayif-halka', question: t('Kapı, pencere ve havalandırma neden zayıf halkadır?', 'Why are doors, windows and ventilation the weak link?'), article: 'ses-koprusu-dolayli-ses-iletimi' },
  { slug: 'desibel-nedir', question: t('Desibel (dB) nedir? 10 dB azalma ne demektir?', 'What is a decibel (dB)? What does a 10 dB reduction mean?'), article: 'db-dba-dbc-farklari' },
  { slug: 'ses-olcumu-nasil-yapilir', question: t('Ses ölçümü nasıl yapılır?', 'How is sound measured?'), article: 'akredite-akustik-olcum-sureci' },
  { slug: 'rw-dntw-lntw-gostergeler', question: t('Rw, DnT,w, L’nT,w gibi göstergeler nedir?', 'What are indicators such as Rw, DnT,w and L’nT,w?'), article: 'akredite-akustik-olcum-sureci' },
  { slug: 'akredite-olcum', question: t('Akredite ölçüm nedir, ne zaman gerekir?', 'What is an accredited measurement, and when is it needed?'), article: 'akredite-akustik-olcum-sureci' },
  { slug: 'olcum-cihazlari', question: t('Ölçümde hangi cihazlar kullanılır?', 'What instruments are used for measurement?'), article: 'akredite-akustik-olcum-sureci' },
  { slug: 'ses-yalitimi-yonetmeligi', question: t('Binalarda ses yalıtımı için yönetmelik var mı?', 'Is there a regulation on sound insulation in buildings?'), article: 'akredite-akustik-olcum-sureci' },
  { slug: 'ses-tamamen-kesilir-mi', question: t('Yalıtım yaptırırsam ses tamamen kesilir mi?', 'If I have insulation installed, will the sound stop completely?'), faq: 'ses-tamamen-kesilir-mi' },
  { slug: 'yalitim-oda-yuksekligi-alani', question: t('Yalıtım odanın yüksekliğini ve alanını azaltır mı?', 'Does insulation reduce the room’s height and floor area?'), faq: 'yalitim-oda-yuksekligi-alani' },
  { slug: 'uygulama-suresi-tasinma', question: t('Yalıtım uygulaması ne kadar sürer, evden taşınmam gerekir mi?', 'How long does the installation take, and do I need to move out?'), faq: 'uygulama-suresi-tasinma' },
  { slug: 'fiyat-nasil-belirlenir', question: t('Fiyat nasıl belirlenir?', 'How is the price determined?'), faq: 'fiyat-nasil-belirlenir' },
  { slug: 'gonderilecek-bilgiler', question: t('Hangi bilgileri ve fotoğrafı göndermem gerekir?', 'What information and photos should I send?'), faq: 'surec-nasil-isler' },
];
