import type { DoorId, FaqItem } from '@revion/schemas';
import { t } from './helpers';

/**
 * Frequently asked questions (lobby + per door). Answers stay factual and avoid
 * guaranteed figures: results depend on the building (see the lobby disclaimer).
 */

const q = (questionTr: string, questionEn: string, answerTr: string, answerEn: string): FaqItem => ({
  question: t(questionTr, questionEn),
  answer: t(answerTr, answerEn),
});

/**
 * Lobby FAQ (brief v3 §4.11): six questions from the knowledge centre (§7.3), Turkish
 * answers verbatim. Once the knowledge-centre content lands, this list can reference
 * its slugs instead of repeating the text.
 */
export const generalFaqs: FaqItem[] = [
  q(
    'Ses yalıtımı ile ses emilimi (akustik düzenleme) aynı şey mi?',
    'Are sound insulation and sound absorption (room acoustics) the same thing?',
    'Hayır. Ses yalıtımı, sesin bir mekândan başka bir mekâna geçmesini engellemeyi hedefler. Bunun için ağır, sızdırmaz ve gerektiğinde ayrık yapılar kullanılır. Ses emilimi ise oda içindeki yankıyı azaltır ve genellikle gözenekli, yumuşak malzemelerle yapılır. Köpük, sünger ya da yumurta kolisi yankıyı azaltabilir ama komşuya geçen sesi belirgin biçimde azaltmaz.',
    'No. Sound insulation aims to stop sound passing from one space to another. It uses heavy, airtight and, where needed, decoupled constructions. Sound absorption reduces the echo inside a room and is usually done with porous, soft materials. Foam, sponge or egg boxes can reduce echo but do not noticeably reduce the sound reaching the neighbours.',
  ),
  q(
    'Yalıtım yaptırırsam ses tamamen kesilir mi?',
    'If I have insulation installed, will the noise stop completely?',
    'Hayır. Tam sessizlik vaat edilemez. Yapı, ses türü ve uygulama kalitesine göre azalma değişir. Amaç, rahatsız edici sesi ölçüyle kabul edilebilir seviyeye indirmektir. Bu yüzden önce keşif ve ölçüm yapıyoruz.',
    'No. Complete silence cannot be promised. The reduction depends on the building, the type of noise and the quality of the work. The aim is to bring disturbing noise down to an acceptable level, verified by measurement. That is why we start with a survey and measurement.',
  ),
  q(
    'Fiyat nasıl belirlenir?',
    'How is the price determined?',
    'Fiyat, mekânın büyüklüğüne, yapı tipine, ses türüne, istenen yalıtım seviyesine ve uygulama zorluğuna göre keşif sonrası belirlenir. Telefonda sabit fiyat verilmez, çünkü yapıyı görmeden doğru hesap yapılamaz. Ücretsiz ön analiz ile süreci başlatabilirsiniz.',
    'The price is set after the survey, based on the size of the space, the building type, the type of noise, the insulation level required and how difficult the work is. We do not give fixed prices over the phone, because a correct calculation is not possible without seeing the building. You can start with the free pre-analysis.',
  ),
  q(
    'Yalıtım uygulaması ne kadar sürer, evden taşınmam gerekir mi?',
    'How long does the work take, and do I need to move out?',
    'Süre yapıya ve kapsama göre değişir. Bazı işler dolu evde, bazıları (döşeme sökümü gibi) boşaltılmış alanda yapılır. Keşifte net bilgi veririz.',
    'It depends on the building and the scope. Some work is done in a furnished home, some (such as removing a floor) in an emptied space. We give clear information at the survey.',
  ),
  q(
    'Hangi bilgileri ve fotoğrafı göndermem gerekir?',
    'What information and photos should I send?',
    'Sorunun nerede ve ne zaman olduğu, kaç katlı bir binada olduğunuz ve yapı tipi (biliyorsanız), ilgili odanın birkaç fotoğrafı yeterli. Bilmediğiniz noktaları keşifte biz belirleriz.',
    'Where and when the problem occurs, how many floors the building has, the building type (if you know it) and a few photos of the room are enough. We work out what you do not know during the survey.',
  ),
  q(
    'Binalarda ses yalıtımı için yönetmelik var mı?',
    'Is there a regulation on sound insulation in buildings?',
    'Evet. Türkiye’de ilgili düzenleme “Binaların Gürültüye Karşı Korunması Hakkında Yönetmelik”tir (Çevre, Şehircilik ve İklim Değişikliği Bakanlığı). Konut, okul, hastane, büro gibi bina işlevlerine göre bölme elemanlarında en düşük havadan ses yalıtımını, döşemelerde en yüksek darbe sesi seviyesini belirler. Yeni yapılacak binalarda en az C akustik performans sınıfı istenir. Sınır değerleri bina işlevine göre değişir, güncel metin Mevzuat Bilgi Sistemi’nde (mevzuat.gov.tr) yayımlanır.',
    'Yes. In Türkiye the relevant rule is the “Regulation on the Protection of Buildings against Noise” (Ministry of Environment, Urbanisation and Climate Change). Depending on the building’s use — housing, school, hospital, office and so on — it sets the minimum airborne sound insulation for separating elements and the maximum impact sound level for floors. New buildings must reach at least acoustic performance class C. Limit values depend on the building’s use; the current text is published in the Legislation Information System (mevzuat.gov.tr).',
  ),
];

export const doorFaqs: Record<DoorId, FaqItem[]> = {
  homeowners: [
    q(
      'Uygulama evde ne kadar alan kaplar?',
      'How much room space does the system take?',
      'Duvar kaplama sistemleri, seçilen kurguya göre genellikle birkaç santimetreden birkaç on santimetreye kadar yer kaplar. Keşifte odanıza göre en ince uygun çözüm önerilir.',
      'Wall linings typically take from a few centimetres to a few tens of centimetres depending on the build-up. The survey recommends the slimmest suitable option for your room.',
    ),
    q(
      'Evde otururken uygulama yapılabilir mi?',
      'Can the work be done while we live there?',
      'Evet. Çalışma alanı korunur, toz kontrol altında tutulur ve iş planlanan günlerde tamamlanır.',
      'Yes. The work area is protected, dust is controlled and the job is finished on the planned days.',
    ),
    q(
      'Üst kat sesine tavandan mı, zeminden mi müdahale edilir?',
      'Is upstairs noise treated from the ceiling or the floor?',
      'En etkili çözüm çoğu zaman sesin kaynağında, yani üst katın zemininde olur. Bu mümkün değilse titreşim askılı asma tavan uygulanır.',
      'The most effective fix is usually at the source — the upstairs floor. If that is not possible, a resiliently hung ceiling is installed.',
    ),
  ],
  mechanical: [
    q(
      'Hidrofor veya jeneratör çalışırken uygulama yapılabilir mi?',
      'Can work be done while pumps or generators run?',
      'Uygulama, bina yönetimi ile planlanan kısa duruşlarla yapılır; sistemlerin hizmet dışı kaldığı süre en aza indirilir.',
      'Work is done during short shutdowns planned with building management, keeping downtime to a minimum.',
    ),
    q(
      'Titreşim takozu nasıl seçilir?',
      'How are vibration mounts selected?',
      'Makinenin ağırlığı, ağırlık dağılımı ve çalışma devri ölçülür; izolatör doğal frekansı bu değerlere göre hesaplanır.',
      'Machine weight, load distribution and operating speed are measured; the isolator natural frequency is calculated from them.',
    ),
    q(
      'Talebi kim iletmeli: yönetim mi, sakin mi?',
      'Who should request it: management or a resident?',
      'Ortak alan ekipmanları için karar genellikle site/bina yönetimindedir. Sakin olarak da talep oluşturabilirsiniz; süreci yönetimle birlikte planlarız.',
      'Decisions on shared equipment usually rest with building management. Residents can also make a request; we plan the process together with management.',
    ),
    q(
      'Endüstriyel tesislerde üretimi durdurmak gerekir mi?',
      'Does production need to stop in industrial plants?',
      'Çoğu uygulama vardiya planına göre aşamalı yapılır; makine temeli gibi işler için kısa ve planlı duruşlar gerekebilir.',
      'Most work is phased around shift schedules; jobs such as machine foundations may need short, planned stops.',
    ),
  ],
  projects: [
    q(
      'Akustik danışmanlığı hangi aşamada almalıyız?',
      'At what stage should acoustic consulting start?',
      'İdeal olarak proje çizim aşamasında. Detaylar erken çözülürse ek maliyet, inşaat sonrası iyileştirmeye göre çok daha düşük kalır.',
      'Ideally at design stage. When details are solved early, extra cost stays far below post-construction remediation.',
    ),
    q(
      'Betonarme ve çelik yapılar için çözümler farklı mı?',
      'Do concrete and steel buildings need different solutions?',
      'Evet. Betonarmede kütleden faydalanılır; hafif ve ağır çelik yapılarda düşük kütle, ayrık (kütle-yay-kütle) katmanlarla telafi edilir.',
      'Yes. Concrete benefits from its mass; light and heavy steel structures compensate for low mass with decoupled (mass-spring-mass) build-ups.',
    ),
    q(
      'Fiyatlandırma nasıl yapılıyor?',
      'How is pricing done?',
      'Sistem bazında m² birim fiyat mantığıyla, kalem kalem şeffaf teklif hazırlanır.',
      'Quotes are itemised and transparent, based on per-m² unit prices for each system.',
    ),
  ],
  engineering: [
    q(
      'Oda içinde oda sistemi ne zaman gerekir?',
      'When is a room-in-room system needed?',
      'Yüksek ses seviyesi ve düşük frekanslı enerji içeren stüdyo, prova odası ve sinema gibi alanlarda, ana yapıdan tamamen ayrık bir iç kabuk gerekir.',
      'In studios, rehearsal rooms and cinemas with high levels and low-frequency energy, an inner shell fully decoupled from the structure is needed.',
    ),
    q(
      'Ölçüm ve raporlama yapıyor musunuz?',
      'Do you measure and report?',
      'Evet. Uygulama öncesi mevcut durum, sonrası ise sonuç ölçülerek raporlanır.',
      'Yes. The baseline is measured before and the result after installation, both reported.',
    ),
  ],
  // Verbatim from brief v3 §7.3 (knowledge centre); the knowledge-centre module will link them.
  commercial: [
    q(
      'Ses yalıtımı ile ses emilimi (akustik düzenleme) aynı şey mi?',
      'Are sound insulation and sound absorption (room acoustics) the same thing?',
      'Hayır. Ses yalıtımı, sesin bir mekândan başka bir mekâna geçmesini engellemeyi hedefler. Bunun için ağır, sızdırmaz ve gerektiğinde ayrık yapılar kullanılır. Ses emilimi ise oda içindeki yankıyı azaltır ve genellikle gözenekli, yumuşak malzemelerle yapılır. Köpük, sünger ya da yumurta kolisi yankıyı azaltabilir ama komşuya geçen sesi belirgin biçimde azaltmaz.',
      'No. Sound insulation aims to stop sound passing from one space to another, using heavy, airtight and, where needed, decoupled constructions. Sound absorption reduces reverberation inside a room and usually uses porous, soft materials. Foam, sponge or egg boxes can reduce echo but do not noticeably reduce the sound reaching the neighbours.',
    ),
    q(
      'Kapı, pencere ve havalandırma neden zayıf halkadır?',
      'Why are doors, windows and ventilation the weak link?',
      'Ses en kolay hava sızıntılarından geçer. Kapı altındaki boşluk, pencere çevresi, havalandırma ya da priz kutuları küçük açıklıklar bile yalıtımı belirgin biçimde düşürür. Bu nedenle sızdırmazlık, yalıtım kadar önemlidir.',
      'Sound passes most easily through air leaks. The gap under a door, around a window, ventilation openings or socket boxes: even small openings noticeably reduce insulation. That is why airtightness matters as much as insulation.',
    ),
    q(
      'Fiyat nasıl belirlenir?',
      'How is the price determined?',
      'Fiyat, mekânın büyüklüğüne, yapı tipine, ses türüne, istenen yalıtım seviyesine ve uygulama zorluğuna göre keşif sonrası belirlenir. Telefonda sabit fiyat verilmez, çünkü yapıyı görmeden doğru hesap yapılamaz. Ücretsiz ön analiz ile süreci başlatabilirsiniz.',
      'The price is set after the survey, based on the size of the space, the building type, the type of noise, the target level and how difficult the installation is. We do not give fixed prices over the phone, because a correct calculation is impossible without seeing the building. You can start with the free initial assessment.',
    ),
  ],
};
