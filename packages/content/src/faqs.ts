import type { DoorId, FaqItem } from '@revion/schemas';
import { doorTerms } from './door-terms';
import { t } from './helpers';

/**
 * Frequently asked questions (lobby + per door). Answers stay factual and avoid
 * guaranteed figures: results depend on the building (see the lobby disclaimer).
 */

const q = (questionTr: string, questionEn: string, answerTr: string, answerEn: string, knowledgeSlug?: string): FaqItem => ({
  question: t(questionTr, questionEn),
  answer: t(answerTr, answerEn),
  ...(knowledgeSlug ? { knowledgeSlug } : {}),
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

/**
 * Door FAQs (brief §5 block 7, §7.2): 3–4 questions per door, taken word for word from
 * the knowledge-centre drafts (brief §7.3, which must not be reworded) and linked to the
 * full answer with `knowledgeSlug`. English is our translation (client question S48).
 * HOOK(knowledge-centre): when its question data lands, resolve these by slug instead of
 * keeping a copy here.
 */
const kc = {
  footsteps: q(
    'Ayak sesi neden geçer, nasıl azaltılır?',
    'Why do footsteps come through, and how are they reduced?',
    'Ayak sesi yapıyı titreştirir, titreşim betonarme döşeme ve duvarlardan alt kata yayılır. Azaltmak için darbe enerjisi yapıya geçmeden elastik bir katmanla (yüzer şap, elastik altlık) kesilir. Alt katta tavana elastik askılı ek bir tavan eklemek de yardımcı olabilir. Hangisinin uygun olduğu yapıya ve tavan yüksekliğine bağlıdır.',
    'Footsteps make the structure vibrate, and the vibration spreads through the concrete slab and walls to the flat below. To reduce it, the impact energy is cut by a resilient layer (floating screed, resilient underlay) before it enters the structure. Adding a resiliently hung ceiling below can also help. Which one fits depends on the building and the ceiling height.',
    doorTerms.footsteps.slug,
  ),
  screedVsParquet: q(
    'Yüzer şap ile yüzer parke aynı şey mi?',
    'Are floating screed and floating parquet the same thing?',
    'Hayır. “Yüzer şap”, kütleli ve elastik katmanla ayrılmış bir sistemdir. “Yüzer parke” ise genellikle parkenin zemine yapıştırılmadan döşenmesi anlamına gelir. İnce köpük altlıkla yapılan yüzer parke ayak sesi yalıtımında sınırlı kalabilir.',
    'No. A “floating screed” is a system with mass, separated by a resilient layer. A “floating parquet” usually just means parquet laid without gluing it to the floor. Floating parquet on a thin foam underlay can be limited for footstep insulation.',
    doorTerms.floatingScreedVsParquet.slug,
  ),
  spaceLoss: q(
    'Yalıtım odanın yüksekliğini ve alanını azaltır mı?',
    'Does insulation reduce the height and floor area of the room?',
    'Evet, her yalıtım sistemi bir miktar kalınlık ekler: ayrık duvar odanın alanını, yüzer şap ve ayrık tavan ise yüksekliği azaltır. Ne kadar kalınlık gerektiği yapıya, ses türüne ve hedefe göre değişir. Keşifte mevcut oda ölçüleri ve kotlar göz önüne alınarak gereken en az kalınlıkla çözüm kurgulanır.',
    'Yes, every insulation system adds some thickness: a decoupled wall reduces the floor area, a floating screed and a decoupled ceiling reduce the height. How much thickness is needed depends on the building, the type of noise and the target. During the survey the solution is planned with the least thickness needed, based on the existing room dimensions and levels.',
    doorTerms.spaceLoss.slug,
  ),
  duration: q(
    'Yalıtım uygulaması ne kadar sürer, evden taşınmam gerekir mi?',
    'How long does the work take, and do I have to move out?',
    'Süre yapıya ve kapsama göre değişir. Bazı işler dolu evde, bazıları (döşeme sökümü gibi) boşaltılmış alanda yapılır. Keşifte net bilgi veririz.',
    'It depends on the building and the scope. Some work is done in a lived-in home, some (such as taking up a floor) in an emptied space. We give you a clear answer during the survey.',
    doorTerms.duration.slug,
  ),
  structureBorne: q(
    'Yapısal titreşim nedir?',
    'What is structure-borne vibration?',
    'Makine, pompa, jeneratör gibi kaynakların, kendi hareketini bağlı olduğu yapıya mekanik olarak aktarmasıdır. Bu titreşim yapı boyunca ilerler ve başka katlarda ya da odalarda ses olarak duyulabilir. Çözüm, kaynağı yapıdan elastik elemanlarla ayırmaktır.',
    'It is when a source such as a machine, pump or generator passes its own movement mechanically into the structure it is fixed to. The vibration travels through the building and can be heard as sound on other floors or in other rooms. The solution is to separate the source from the structure with resilient elements.',
    doorTerms.structureBorne.slug,
  ),
  mount: q(
    'Takoz nasıl çalışır?',
    'How does a vibration isolator work?',
    'Takoz (titreşim izolatörü), makine ile taşıyıcı yapı arasına konan elastik bir elemandır. Makine titreşimi takoza girer, takoz bunu yapıya aktarmak yerine büyük kısmını tutar. Titreşim, ancak makinenin çalışma frekansı takozun doğal frekansının yaklaşık 1,4 katını (√2) aştığında azalmaya başlar. Uygulamada bu oran genellikle 3 ve üzeri hedeflenir. Oran 1’e yaklaşırsa rezonans oluşur ve titreşim azalmak yerine büyür. Bu yüzden takoz seçimi makine ağırlığı ve devrine göre hesaplanır, tahminle yapılmaz.',
    'An isolator (vibration mount) is a resilient element placed between the machine and the supporting structure. The machine’s vibration enters the mount, which holds back most of it instead of passing it on to the structure. Vibration only starts to decrease once the machine’s operating frequency exceeds about 1.4 times (√2) the mount’s natural frequency. In practice a ratio of 3 or more is usually targeted. If the ratio approaches 1, resonance occurs and vibration grows instead of falling. That is why mounts are selected by calculation from the machine’s weight and speed, never by guesswork.',
    doorTerms.mount.slug,
  ),
  mountTypes: q(
    'Elastomerik takoz ile yaylı takoz arasındaki fark nedir?',
    'What is the difference between elastomeric and spring mounts?',
    'Elastomerik (kauçuk benzeri) takozlar küçük ve ekonomiktir, genellikle orta ve yüksek frekanslı titreşim için uygundur. Sağladıkları sehim sınırlıdır. Yaylı takozlar büyük sehim sağlar. Düşük doğal frekans gerektiğinde, özellikle düşük devirli ve ağır ekipmanlarda kullanılır. Çelik yaylar yüksek frekanslı sesi iletebildiği için yayın altına genellikle elastomer ped eklenir. Hangisinin uygun olduğu makine ve ortam hesabıyla belirlenir.',
    'Elastomeric (rubber-like) mounts are small and economical, usually suited to mid- and high-frequency vibration. Their deflection is limited. Spring mounts provide large deflection. They are used when a low natural frequency is needed, especially for slow-running, heavy equipment. Because steel springs can pass high-frequency sound, an elastomer pad is usually added under the spring. Which one fits is decided by calculating the machine and its surroundings.',
    doorTerms.mountTypes.slug,
  ),
  naturalFrequency: q(
    'Doğal frekans nedir?',
    'What is natural frequency?',
    'Bir sistemin serbest bırakıldığında kendiliğinden salındığı frekanstır. Bir takozun doğal frekansı düştükçe, makinenin titreşimini daha iyi ayırır. Ancak çalışma frekansına çok yakın olursa sistem rezonansa girer ve titreşim büyür. Bu yüzden hesap şarttır.',
    'It is the frequency at which a system oscillates by itself when released. The lower a mount’s natural frequency, the better it isolates the machine’s vibration. But if it is too close to the operating frequency, the system resonates and vibration grows. That is why calculation is essential.',
    doorTerms.naturalFrequency.slug,
  ),
  soundBridge: q(
    'Ses köprüsü nedir?',
    'What is a sound bridge?',
    'Yalıtım katmanını “atlayarak” sesin geçtiği sert bağlantıdır. Örneğin, yüzer şabın duvara değmesi, bir profil ya da vidanın iki katmanı birleştirmesi, borunun yalıtımsız geçişi ya da priz kutularının karşılıklı yerleşimi. Küçük bir ses köprüsü bile pahalı bir yalıtımın etkisini ciddi biçimde azaltabilir. Bu yüzden keşifte ses köprülerini arıyoruz.',
    'It is a rigid connection through which sound “skips” the insulation layer. For example, a floating screed touching the wall, a stud or screw joining two layers, a pipe passing through without insulation, or socket boxes placed back to back. Even a small sound bridge can seriously reduce the effect of expensive insulation. That is why we look for sound bridges during the survey.',
    doorTerms.soundBridge.slug,
  ),
  lightSteel: q(
    'Hafif çelik yapıda ses yalıtımı neden daha zordur?',
    'Why is sound insulation harder in light steel buildings?',
    'Hafif çelik (LGSF) yapılarda duvar ve döşeme daha az kütleye sahiptir. Kütle az olunca özellikle düşük frekanslı sesler ve darbe sesi daha kolay geçer. Çözüm, kütleyi çok katlı kaplamayla artırmak, profilleri ayrıştırmak, boşluğu mineral yünle doldurmak ve elastik bağlantılar kullanmaktır.',
    'In light steel (LGSF) buildings, walls and floors have less mass. With less mass, low-frequency sound and impact noise in particular pass more easily. The solution is to add mass with multi-layer boarding, decouple the studs, fill the cavity with mineral wool and use resilient connections.',
    doorTerms.lightSteel.slug,
  ),
  concrete: q(
    'Betonarme yapıda neden hâlâ ses duyulur?',
    'Why can you still hear noise in a concrete building?',
    'Betonarme kütle olarak yüksek olduğu için havadan gelen sesi iyi tutar. Ancak yapı sertliği nedeniyle darbe ve titreşim sesi yapı boyunca kolayca yayılır. Ayrıca tesisat, priz kutuları ve kapı/pencere gibi zayıf noktalar sesi geçirir.',
    'Concrete has a lot of mass, so it holds back airborne sound well. But because the structure is stiff, impact and vibration noise spread easily through it. Weak points such as services, socket boxes and doors/windows also let sound through.',
    doorTerms.concrete.slug,
  ),
  regulation: q(
    'Binalarda ses yalıtımı için yönetmelik var mı?',
    'Is there a regulation for sound insulation in buildings?',
    'Evet. Türkiye’de ilgili düzenleme “Binaların Gürültüye Karşı Korunması Hakkında Yönetmelik”tir (Çevre, Şehircilik ve İklim Değişikliği Bakanlığı). Konut, okul, hastane, büro gibi bina işlevlerine göre bölme elemanlarında en düşük havadan ses yalıtımını, döşemelerde en yüksek darbe sesi seviyesini belirler. Yeni yapılacak binalarda en az C akustik performans sınıfı istenir. Sınır değerleri bina işlevine göre değişir, güncel metin Mevzuat Bilgi Sistemi’nde (mevzuat.gov.tr) yayımlanır.',
    'Yes. In Türkiye the relevant rule is the “Regulation on the Protection of Buildings Against Noise” (Ministry of Environment, Urbanisation and Climate Change). Depending on the building’s use (housing, school, hospital, office and so on) it sets the minimum airborne sound insulation of separating elements and the maximum impact sound level of floors. New buildings must reach at least acoustic performance class C. Limit values depend on the building’s use; the current text is published in the Legislation Information System (mevzuat.gov.tr).',
    doorTerms.regulation.slug,
  ),
  massSpringMass: q(
    'Kütle-yay-kütle nedir?',
    'What is mass-spring-mass?',
    'İki ağır katmanın arasında esnek bir “yay” görevi gören hava boşluğu ve/veya elastik katman bulunan sistemdir. Tek ve çok kalın bir duvar yerine, iki ince ama ağır katmanı ayrı tutmak daha iyi yalıtım sağlayabilir. Boşluğa mineral yün gibi emici malzeme koymak yalıtımı artırır. Ancak iki katman sert bir bağlantıyla (profil, vida, çivi) birbirine bağlanırsa ses oradan geçer ve avantaj kaybolur (bkz. ses köprüsü).',
    'It is a system with an air gap and/or resilient layer acting as a flexible “spring” between two heavy layers. Instead of one very thick wall, keeping two thinner but heavy layers apart can insulate better. Putting an absorbent material such as mineral wool in the cavity improves insulation. But if the two layers are joined by a rigid connection (stud, screw, nail), sound passes through it and the advantage is lost (see sound bridge).',
    doorTerms.massSpringMass.slug,
  ),
  lowFrequency: q(
    'Düşük frekanslı (bas) sesler neden daha zor yalıtılır?',
    'Why are low-frequency (bass) sounds harder to insulate?',
    'Düşük frekanslı ses yapıyı daha kolay titreştirir ve kütle yasasına göre yalıtım düşük frekansta daha azdır. Bas müzik, kapı çarpması ve ayak sesi bu yüzden duvar ve döşemeden daha kolay geçer. Çözüm genellikle daha fazla kütle, daha derin boşluk ve yapıdan ayrıştırmadır. Hafif yapılarda bu zorluk daha belirgindir.',
    'Low-frequency sound makes the structure vibrate more easily, and according to the mass law insulation is lower at low frequencies. That is why bass music, slamming doors and footsteps pass through walls and floors more easily. The solution is usually more mass, a deeper cavity and decoupling from the structure. The difficulty is more pronounced in lightweight buildings.',
    doorTerms.lowFrequency.slug,
  ),
  insulationVsAbsorption: q(
    'Ses yalıtımı ile ses emilimi (akustik düzenleme) aynı şey mi?',
    'Are sound insulation and sound absorption (room acoustics) the same thing?',
    'Hayır. Ses yalıtımı, sesin bir mekândan başka bir mekâna geçmesini engellemeyi hedefler. Bunun için ağır, sızdırmaz ve gerektiğinde ayrık yapılar kullanılır. Ses emilimi ise oda içindeki yankıyı azaltır ve genellikle gözenekli, yumuşak malzemelerle yapılır. Köpük, sünger ya da yumurta kolisi yankıyı azaltabilir ama komşuya geçen sesi belirgin biçimde azaltmaz.',
    'No. Sound insulation aims to stop sound passing from one space to another, using heavy, airtight and, where needed, decoupled constructions. Sound absorption reduces reverberation inside a room and usually uses porous, soft materials. Foam, sponge or egg boxes can reduce echo but do not noticeably reduce the sound reaching the neighbours.',
    doorTerms.insulationVsAbsorption.slug,
  ),
  weakLinks: q(
    'Kapı, pencere ve havalandırma neden zayıf halkadır?',
    'Why are doors, windows and ventilation the weak link?',
    'Ses en kolay hava sızıntılarından geçer. Kapı altındaki boşluk, pencere çevresi, havalandırma ya da priz kutuları küçük açıklıklar bile yalıtımı belirgin biçimde düşürür. Bu nedenle sızdırmazlık, yalıtım kadar önemlidir.',
    'Sound passes most easily through air leaks. The gap under a door, around a window, ventilation openings or socket boxes: even small openings noticeably reduce insulation. That is why airtightness matters as much as insulation.',
    doorTerms.weakLinks.slug,
  ),
  price: q(
    'Fiyat nasıl belirlenir?',
    'How is the price determined?',
    'Fiyat, mekânın büyüklüğüne, yapı tipine, ses türüne, istenen yalıtım seviyesine ve uygulama zorluğuna göre keşif sonrası belirlenir. Telefonda sabit fiyat verilmez, çünkü yapıyı görmeden doğru hesap yapılamaz. Ücretsiz ön analiz ile süreci başlatabilirsiniz.',
    'The price is set after the survey, based on the size of the space, the building type, the type of noise, the target level and how difficult the installation is. We do not give fixed prices over the phone, because a correct calculation is impossible without seeing the building. You can start with the free initial assessment.',
    doorTerms.price.slug,
  ),
  silence: q(
    'Yalıtım yaptırırsam ses tamamen kesilir mi?',
    'If I insulate, will the noise stop completely?',
    'Hayır. Tam sessizlik vaat edilemez. Yapı, ses türü ve uygulama kalitesine göre azalma değişir. Amaç, rahatsız edici sesi ölçüyle kabul edilebilir seviyeye indirmektir. Bu yüzden önce keşif ve ölçüm yapıyoruz.',
    'No. Complete silence cannot be promised. The reduction depends on the building, the type of noise and the quality of the installation. The aim is to bring disturbing noise down to an acceptable level, verified by measurement. That is why we start with a survey and measurement.',
    doorTerms.silence.slug,
  ),
};

/**
 * Per-door selection. The old door FAQs were replaced: they contained claims the brief
 * does not support (fixed thickness ranges, per-m² pricing, "we measure and report":
 * client question S17).
 */
export const doorFaqs: Record<DoorId, FaqItem[]> = {
  homeowners: [kc.footsteps, kc.screedVsParquet, kc.spaceLoss, kc.duration],
  mechanical: [kc.structureBorne, kc.mount, kc.mountTypes, kc.naturalFrequency],
  projects: [kc.soundBridge, kc.lightSteel, kc.concrete, kc.regulation],
  engineering: [kc.massSpringMass, kc.lowFrequency, kc.weakLinks, kc.insulationVsAbsorption],
  commercial: [kc.insulationVsAbsorption, kc.weakLinks, kc.price, kc.silence],
};
