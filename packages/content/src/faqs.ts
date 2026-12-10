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

export const generalFaqs: FaqItem[] = [
  q(
    'Ön analiz ve keşif ücretli mi?',
    'Is the initial assessment or survey charged?',
    'Online ön analiz formu ücretsizdir ve hiçbir yükümlülük doğurmaz. Yerinde keşif ve ölçüm koşulları talebinize göre ayrıca bildirilir.',
    'The online assessment form is free and without obligation. Conditions for an on-site survey and measurement are communicated for each request.',
  ),
  q(
    'Sesi tamamen yok edebilir misiniz?',
    'Can you eliminate noise completely?',
    'Hayır, her ortamda "sıfır ses" sözü verilmez. Amacımız, ölçüm ve doğru katman kurgusuyla rahatsız edici gürültü ve titreşimi kontrol altına almaktır.',
    'No, "zero noise" cannot be promised everywhere. Our goal is to bring disturbing noise and vibration under control through measurement and the right build-up.',
  ),
  q(
    'Hangi çözümün bana uygun olduğunu nasıl anlarım?',
    'How do I know which solution fits me?',
    'Lobideki beş kapıdan size en yakın olanı seçin veya "Doğru çözümü bulun" bölümündeki iki soruyu yanıtlayın. Emin değilseniz formda "Emin değilim" seçeneği her zaman vardır.',
    'Choose the closest of the five doors in the lobby, or answer the two questions in "Find the right solution". If you are unsure, every form offers an "I\'m not sure" option.',
  ),
  q(
    'Gönderdiğim fotoğraf ve bilgiler nasıl korunuyor?',
    'How are my photos and details protected?',
    // Brief v3 §8: only claims the live infrastructure really provides (hosting decision: client question S33).
    'Bilgileriniz yalnızca talebinizi yanıtlamak için kullanılır ve üçüncü kişilerle paylaşılmaz. Ayrıntılar KVKK sayfasında.',
    'Your details are used only to respond to your request and are not shared with third parties. Details on the privacy page.',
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
