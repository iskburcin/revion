import type { KnowledgeQuestion } from '@revion/schemas';
import { t } from '../helpers';

/**
 * Brief v3 §7.3 — every question and answer, Turkish text VERBATIM (never reword, never
 * change a number or standard). Each answer is split into `shortAnswer` + `details` only at
 * a sentence boundary (ADR-0014, TODO(client S45)). English is a faithful translation,
 * hidden from the menu until parity (S48).
 *
 * Generated once from the brief's .docx; the TR text is guarded by a checksum test
 * (`apps/web/test/knowledge.test.ts`), so an accidental edit fails CI.
 */

/** TODO(client S49): one date per answer for now, set to the first publication date. */
const UPDATED_AT = '2026-12-10';

export const knowledgeQuestions: KnowledgeQuestion[] = [
  {
    slug: "ses-yalitimi-ses-emilimi-farki",
    category: "basics",
    question: t("Ses yalıtımı ile ses emilimi (akustik düzenleme) aynı şey mi?", "Are sound insulation and sound absorption (room acoustics) the same thing?"),
    shortAnswer: t(
      "Hayır. Ses yalıtımı, sesin bir mekândan başka bir mekâna geçmesini engellemeyi hedefler.",
      "No. Sound insulation aims to stop sound passing from one room to another.",
    ),
    details: t(
      "Bunun için ağır, sızdırmaz ve gerektiğinde ayrık yapılar kullanılır. Ses emilimi ise oda içindeki yankıyı azaltır ve genellikle gözenekli, yumuşak malzemelerle yapılır. Köpük, sünger ya da yumurta kolisi yankıyı azaltabilir ama komşuya geçen sesi belirgin biçimde azaltmaz.",
      "It uses heavy, airtight and, where needed, decoupled constructions. Sound absorption, on the other hand, reduces reverberation inside a room and is usually done with porous, soft materials. Foam, sponge or egg cartons can reduce reverberation, but they do not noticeably reduce the sound reaching the neighbours.",
    ),
    related: ["havadan-ses-darbe-sesi-farki", "yanki-suresi", "ses-tamamen-kesilir-mi"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "havadan-ses-darbe-sesi-farki",
    category: "basics",
    question: t("Havadan gelen ses ile darbe sesi arasındaki fark nedir?", "What is the difference between airborne sound and impact sound?"),
    shortAnswer: t(
      "Havadan gelen ses (konuşma, müzik, TV) havada yayılır ve duvarı ya da döşemeyi titreştirerek diğer tarafa geçer. Darbe sesi (ayak sesi, düşen cisim) ise doğrudan yapıya çarparak yapıyı titreştirir.",
      "Airborne sound (speech, music, TV) travels through the air and passes to the other side by making the wall or floor vibrate. Impact sound (footsteps, a dropped object), by contrast, strikes the structure directly and makes it vibrate.",
    ),
    details: t(
      "Çözümleri farklıdır: havadan gelen sesi çoğunlukla kütle, sızdırmazlık ve ayrık katmanlar azaltır; darbe sesini ise darbenin yapıya geçişini kesen elastik katmanlar (örneğin yüzer şap).",
      "Their solutions differ: airborne sound is mostly reduced by mass, airtightness and decoupled layers; impact sound by elastic layers that cut the impact’s path into the structure (for example a floating screed).",
    ),
    related: ["yuzer-doseme-nedir", "kutle-yasasi", "ayak-sesi-nasil-azaltilir"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "desibel-nedir",
    category: "basics",
    question: t("Desibel (dB) nedir? 10 dB azalma ne demektir?", "What is a decibel (dB)? What does a 10 dB reduction mean?"),
    shortAnswer: t(
      "Desibel, ses seviyesini ölçen logaritmik bir birimdir.",
      "The decibel is a logarithmic unit that measures sound level.",
    ),
    details: t(
      "Bu yüzden 10 dB’lik bir değişiklik küçük görünse de büyük etki yapar. Kabaca, 10 dB azalma sesin yaklaşık yarı kadar yüksek algılanması anlamına gelir. 3 dB’lik bir değişiklik ise ses enerjisinin yarısı ya da iki katı demektir ama kulakla zor fark edilir.",
      "That is why a 10 dB change may look small but has a big effect. Roughly, a 10 dB reduction means the sound is perceived as about half as loud. A 3 dB change, on the other hand, means half or double the sound energy, yet it is hard to notice by ear.",
    ),
    related: ["ses-tamamen-kesilir-mi", "rw-dntw-lntw-gostergeler", "ses-olcumu-nasil-yapilir"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "ses-tamamen-kesilir-mi",
    category: "basics",
    question: t("Yalıtım yaptırırsam ses tamamen kesilir mi?", "If I have insulation installed, will the sound stop completely?"),
    shortAnswer: t(
      "Hayır. Tam sessizlik vaat edilemez.",
      "No. Total silence cannot be promised.",
    ),
    details: t(
      "Yapı, ses türü ve uygulama kalitesine göre azalma değişir. Amaç, rahatsız edici sesi ölçüyle kabul edilebilir seviyeye indirmektir. Bu yüzden önce keşif ve ölçüm yapıyoruz.",
      "The reduction varies with the building, the type of sound and the quality of the installation. The goal is to bring disturbing sound down to an acceptable level, verified by measurement. That is why we start with a survey and measurement.",
    ),
    related: ["desibel-nedir", "ses-olcumu-nasil-yapilir", "fiyat-nasil-belirlenir"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "kutle-yasasi",
    category: "basics",
    question: t("Kütle yasası nedir?", "What is the mass law?"),
    shortAnswer: t(
      "Tek bir katmanda (duvar ya da döşeme) kütle arttıkça havadan gelen ses geçişi azalır.",
      "In a single layer (wall or floor), airborne sound transmission decreases as mass increases.",
    ),
    details: t(
      "Teorik olarak, kütle iki katına çıktığında yalıtım yaklaşık 5-6 dB artar, pratikte biraz daha az. Yani sadece kütleyle ilerlemek giderek maliyetli ve ağır hale gelir. Bu nedenle kütleyi ayrıştırma ile birleştiririz (bkz. kütle-yay-kütle).",
      "In theory, doubling the mass increases insulation by about 5-6 dB; in practice a little less. So relying on mass alone becomes increasingly costly and heavy. That is why we combine mass with decoupling (see mass-spring-mass).",
    ),
    related: ["kutle-yay-kutle", "dusuk-frekans-bas-sesler", "gazbeton-tugla-farki"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "kutle-yay-kutle",
    category: "basics",
    question: t("Kütle-yay-kütle nedir?", "What is mass-spring-mass?"),
    shortAnswer: t(
      "İki ağır katmanın arasında esnek bir “yay” görevi gören hava boşluğu ve/veya elastik katman bulunan sistemdir.",
      "It is a system with an air gap and/or elastic layer acting as a flexible “spring” between two heavy layers.",
    ),
    details: t(
      "Tek ve çok kalın bir duvar yerine, iki ince ama ağır katmanı ayrı tutmak daha iyi yalıtım sağlayabilir. Boşluğa mineral yün gibi emici malzeme koymak yalıtımı artırır. Ancak iki katman sert bir bağlantıyla (profil, vida, çivi) birbirine bağlanırsa ses oradan geçer ve avantaj kaybolur (bkz. ses köprüsü).",
      "Instead of a single, very thick wall, keeping two thin but heavy layers apart can give better insulation. Putting an absorbent material such as mineral wool in the gap increases insulation. But if the two layers are joined by a rigid connection (stud, screw, nail), sound passes through it and the advantage is lost (see sound bridge).",
    ),
    related: ["ses-koprusu", "rezonans-bosluk-rezonansi", "bosluga-mineral-yun"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "ses-koprusu",
    category: "basics",
    question: t("Ses köprüsü nedir?", "What is a sound bridge?"),
    shortAnswer: t(
      "Yalıtım katmanını “atlayarak” sesin geçtiği sert bağlantıdır.",
      "It is a rigid connection through which sound “bypasses” the insulation layer.",
    ),
    details: t(
      "Örneğin, yüzer şabın duvara değmesi, bir profil ya da vidanın iki katmanı birleştirmesi, borunun yalıtımsız geçişi ya da priz kutularının karşılıklı yerleşimi. Küçük bir ses köprüsü bile pahalı bir yalıtımın etkisini ciddi biçimde azaltabilir. Bu yüzden keşifte ses köprülerini arıyoruz.",
      "For example, a floating screed touching the wall, a stud or screw joining two layers, an unisolated pipe penetration, or socket boxes placed back to back. Even a small sound bridge can seriously reduce the effect of expensive insulation. That is why we look for sound bridges during the survey.",
    ),
    related: ["kutle-yay-kutle", "kenar-bandi", "kapi-pencere-havalandirma-zayif-halka"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "rezonans-bosluk-rezonansi",
    category: "basics",
    question: t("Rezonans ve boşluk rezonansı nedir?", "What are resonance and cavity resonance?"),
    shortAnswer: t(
      "Her sistemin kendi doğal titreşim frekansı vardır. Kütle-yay-kütle sistemlerde iki katman, aradaki boşlukla birlikte belli bir frekansta birlikte salınır (kütle-hava-kütle rezonansı).",
      "Every system has its own natural vibration frequency. In mass-spring-mass systems the two layers, together with the gap between them, oscillate together at a certain frequency (mass-air-mass resonance).",
    ),
    details: t(
      "Bu frekansın çevresinde yalıtım düşer, üzerindeki frekanslarda ise çift katmanın avantajı belirginleşir. Boşluk derinliği ve katman kütlesi arttıkça bu frekans düşer, yani avantaj daha geniş bir aralıkta devreye girer. Bu nedenle boşluk derinliği, katman ağırlığı ve boşluk dolgusu birlikte hesaplanır.",
      "Around this frequency insulation drops, while at frequencies above it the advantage of the double layer becomes clear. As the gap depth and layer mass increase, this frequency falls, so the advantage comes into play over a wider range. That is why gap depth, layer weight and cavity infill are calculated together.",
    ),
    related: ["kutle-yay-kutle", "dogal-frekans", "dusuk-frekans-bas-sesler"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "dusuk-frekans-bas-sesler",
    category: "basics",
    question: t("Düşük frekanslı (bas) sesler neden daha zor yalıtılır?", "Why are low-frequency (bass) sounds harder to insulate?"),
    shortAnswer: t(
      "Düşük frekanslı ses yapıyı daha kolay titreştirir ve kütle yasasına göre yalıtım düşük frekansta daha azdır.",
      "Low-frequency sound makes the structure vibrate more easily, and according to the mass law insulation is lower at low frequencies.",
    ),
    details: t(
      "Bas müzik, kapı çarpması ve ayak sesi bu yüzden duvar ve döşemeden daha kolay geçer. Çözüm genellikle daha fazla kütle, daha derin boşluk ve yapıdan ayrıştırmadır. Hafif yapılarda bu zorluk daha belirgindir.",
      "That is why bass music, door slams and footsteps pass through walls and floors more easily. The solution is usually more mass, a deeper cavity and decoupling from the structure. In lightweight buildings this difficulty is more pronounced.",
    ),
    related: ["kutle-yasasi", "rezonans-bosluk-rezonansi", "hafif-celik-ses-yalitimi"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "yanki-suresi",
    category: "basics",
    question: t("Yankı süresi nedir, ölçümde neden önemlidir?", "What is reverberation time, and why does it matter in measurement?"),
    shortAnswer: t(
      "Yankı süresi (reverberasyon süresi), ses kesildikten sonra oda içindeki ses seviyesinin 60 dB düşmesi için geçen süredir.",
      "Reverberation time is the time it takes for the sound level in a room to drop by 60 dB after the sound stops.",
    ),
    details: t(
      "Sert yüzeylerin çok olduğu odada uzun, emici yüzeylerin çok olduğu odada kısadır. Yalıtım ölçümünde alıcı odadaki ses seviyesi odanın yankısına göre farklı çıkar. Bu yüzden sonuç yankı süresine göre düzeltilir. DnT ve L’nT göstergelerindeki “T” bu düzeltmeyi ifade eder.",
      "It is long in a room with many hard surfaces and short in a room with many absorbent surfaces. In an insulation measurement, the sound level in the receiving room comes out differently depending on the room’s reverberation. That is why the result is corrected for reverberation time. The “T” in the DnT and L’nT indicators refers to this correction.",
    ),
    related: ["ses-olcumu-nasil-yapilir", "rw-dntw-lntw-gostergeler", "ses-yalitimi-ses-emilimi-farki"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "yuzer-doseme-nedir",
    category: "residential-impact",
    question: t("Yüzer döşeme nedir?", "What is a floating floor?"),
    shortAnswer: t(
      "Taşıyıcı döşemenin üzerine elastik bir katman serilir, onun üzerine ayrı bir döşeme katmanı (genellikle şap) konur.",
      "An elastic layer is laid on the structural slab, and a separate floor layer (usually screed) is placed on top of it.",
    ),
    details: t(
      "Üst katman taşıyıcıdan ve duvarlardan mekanik olarak ayrıldığı için “yüzer” denir. Ayak sesi gibi darbeler alt kata doğrudan geçemez. Kenarlarda duvarlarla temas olmaması (kenar bandı) çok önemlidir.",
      "It is called “floating” because the top layer is mechanically separated from the structure and the walls. Impacts such as footsteps cannot pass directly to the floor below. It is very important that there is no contact with the walls at the edges (edge strip).",
    ),
    related: ["sap-alti-yuzer-zemin", "kenar-bandi", "havadan-ses-darbe-sesi-farki"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "sap-alti-yuzer-zemin",
    category: "residential-impact",
    question: t("Şap altı yüzer zemin nedir?", "What is a floating screed floor?"),
    shortAnswer: t(
      "Betonarme taşıyıcı döşemenin üzerine sırasıyla darbe yalıtım levhası (elastik malzeme), ayırıcı bir örtü (naylon gibi) ve çimento esaslı şap serilir.",
      "On the reinforced concrete structural slab, an impact insulation board (elastic material), a separating sheet (such as polyethylene) and a cement-based screed are laid in that order.",
    ),
    details: t(
      "Şap, taşıyıcıdan elastik katmanla ayrılır. Duvarların çevresinde kenar bandı bulunur ki şap duvara temas etmesin. Üzerine kaplama (seramik, parke) yapılır. Doğru uygulandığında ayak sesini belirgin biçimde azaltır.",
      "The screed is separated from the structure by the elastic layer. An edge strip runs around the walls so that the screed does not touch them. The finish (ceramic tiles, parquet) is laid on top. When installed correctly, it noticeably reduces footstep noise.",
    ),
    related: ["yuzer-doseme-nedir", "kenar-bandi", "yuzer-sap-yuzer-parke-farki"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "yuzer-sap-yuzer-parke-farki",
    category: "residential-impact",
    question: t("Yüzer şap ile yüzer parke aynı şey mi?", "Is a floating screed the same as a floating parquet?"),
    shortAnswer: t(
      "Hayır. “Yüzer şap”, kütleli ve elastik katmanla ayrılmış bir sistemdir.",
      "No. A “floating screed” is a system with mass, separated by an elastic layer.",
    ),
    details: t(
      "“Yüzer parke” ise genellikle parkenin zemine yapıştırılmadan döşenmesi anlamına gelir. İnce köpük altlıkla yapılan yüzer parke ayak sesi yalıtımında sınırlı kalabilir.",
      "A “floating parquet”, on the other hand, usually means parquet laid without being glued to the floor. A floating parquet on a thin foam underlay may be of limited help against footstep noise.",
    ),
    related: ["sap-alti-yuzer-zemin", "ayak-sesi-nasil-azaltilir", "yuzer-doseme-nedir"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "kenar-bandi",
    category: "residential-impact",
    question: t("Kenar bandı neden önemlidir?", "Why does the edge strip matter?"),
    shortAnswer: t(
      "Kenar bandı, yüzer şabın duvar ve kolonlarla temas etmesini engelleyen elastik şerittir.",
      "The edge strip is an elastic band that stops the floating screed from touching walls and columns.",
    ),
    details: t(
      "Şap duvara değerse darbe enerjisi duvardan alt kata geçer ve yüzer sistemin faydası azalır. Bant, şap ve kaplama bittikten sonra taşan kısmından kesilir, böylece süpürgelik ya da sıva sert bir köprü oluşturmaz.",
      "If the screed touches the wall, impact energy passes through the wall to the floor below and the benefit of the floating system is reduced. The strip is trimmed where it sticks out only after the screed and finish are complete, so that the skirting or plaster does not form a rigid bridge.",
    ),
    related: ["yuzer-doseme-nedir", "ses-koprusu", "sap-alti-yuzer-zemin"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "ayak-sesi-nasil-azaltilir",
    category: "residential-impact",
    question: t("Ayak sesi neden geçer, nasıl azaltılır?", "Why do footsteps carry through, and how can they be reduced?"),
    shortAnswer: t(
      "Ayak sesi yapıyı titreştirir, titreşim betonarme döşeme ve duvarlardan alt kata yayılır.",
      "Footsteps make the structure vibrate, and the vibration spreads through the concrete slab and walls to the floor below.",
    ),
    details: t(
      "Azaltmak için darbe enerjisi yapıya geçmeden elastik bir katmanla (yüzer şap, elastik altlık) kesilir. Alt katta tavana elastik askılı ek bir tavan eklemek de yardımcı olabilir. Hangisinin uygun olduğu yapıya ve tavan yüksekliğine bağlıdır.",
      "To reduce it, the impact energy is cut by an elastic layer (floating screed, elastic underlay) before it enters the structure. Adding a suspended ceiling on elastic hangers in the room below can also help. Which one suits depends on the building and the ceiling height.",
    ),
    related: ["yuzer-doseme-nedir", "yuzer-sap-yuzer-parke-farki", "betonarme-ses-duyulur"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "bosluga-mineral-yun",
    category: "residential-impact",
    question: t("Boşluğa mineral yün koymak neden önemli?", "Why does putting mineral wool in the cavity matter?"),
    shortAnswer: t(
      "Havayla dolu bir boşluk yay gibi çalışır ama içeride sesin yansıyıp rezonans yapmasına da neden olabilir.",
      "An air-filled cavity works like a spring, but it can also make sound reflect inside and resonate.",
    ),
    details: t(
      "Mineral yün gibi emici malzeme bu etkiyi azaltır ve yalıtımı artırır.",
      "An absorbent material such as mineral wool reduces this effect and increases insulation.",
    ),
    related: ["kutle-yay-kutle", "rezonans-bosluk-rezonansi", "cift-kat-alcipan"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "cift-kat-alcipan",
    category: "residential-impact",
    question: t("Alçıpanı çift kat yapmak yeterli mi?", "Is a double layer of plasterboard enough?"),
    shortAnswer: t(
      "Kütle artar ve yalıtım iyileşebilir. Ama ek yerleri, profil bağlantıları ve boşluk dolgusu uygun değilse kazanç sınırlı kalır.",
      "Mass increases and insulation may improve. But if the joints, stud connections and cavity infill are not right, the gain stays limited.",
    ),
    details: t(
      "En iyi sonuç için katmanlar ayrık iskelet ve doğru dolguyla tasarlanır.",
      "For the best result, the layers are designed with a decoupled frame and the right infill.",
    ),
    related: ["kutle-yay-kutle", "ses-koprusu", "bosluga-mineral-yun"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "kapi-pencere-havalandirma-zayif-halka",
    category: "residential-impact",
    question: t("Kapı, pencere ve havalandırma neden zayıf halkadır?", "Why are doors, windows and ventilation the weak link?"),
    shortAnswer: t(
      "Ses en kolay hava sızıntılarından geçer.",
      "Sound passes most easily through air leaks.",
    ),
    details: t(
      "Kapı altındaki boşluk, pencere çevresi, havalandırma ya da priz kutuları küçük açıklıklar bile yalıtımı belirgin biçimde düşürür. Bu nedenle sızdırmazlık, yalıtım kadar önemlidir.",
      "Even small openings such as the gap under a door, around a window, a ventilation opening or socket boxes noticeably lower the insulation. That is why airtightness is as important as insulation.",
    ),
    related: ["ses-koprusu", "betonarme-ses-duyulur", "cift-kat-alcipan"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "yalitim-oda-yuksekligi-alani",
    category: "residential-impact",
    question: t("Yalıtım odanın yüksekliğini ve alanını azaltır mı?", "Does insulation reduce the room’s height and floor area?"),
    shortAnswer: t(
      "Evet, her yalıtım sistemi bir miktar kalınlık ekler: ayrık duvar odanın alanını, yüzer şap ve ayrık tavan ise yüksekliği azaltır.",
      "Yes, every insulation system adds some thickness: a decoupled wall reduces the room’s floor area, a floating screed and a decoupled ceiling reduce its height.",
    ),
    details: t(
      "Ne kadar kalınlık gerektiği yapıya, ses türüne ve hedefe göre değişir. Keşifte mevcut oda ölçüleri ve kotlar göz önüne alınarak gereken en az kalınlıkla çözüm kurgulanır.",
      "How much thickness is needed depends on the building, the type of sound and the target. During the survey, the solution is designed with the minimum thickness needed, taking the existing room dimensions and levels into account.",
    ),
    related: ["yuzer-doseme-nedir", "ayak-sesi-nasil-azaltilir", "uygulama-suresi-tasinma"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "yapisal-titresim",
    category: "vibration",
    question: t("Yapısal titreşim nedir?", "What is structure-borne vibration?"),
    shortAnswer: t(
      "Makine, pompa, jeneratör gibi kaynakların, kendi hareketini bağlı olduğu yapıya mekanik olarak aktarmasıdır.",
      "It is when sources such as machines, pumps or generators transfer their own motion mechanically to the structure they are attached to.",
    ),
    details: t(
      "Bu titreşim yapı boyunca ilerler ve başka katlarda ya da odalarda ses olarak duyulabilir. Çözüm, kaynağı yapıdan elastik elemanlarla ayırmaktır.",
      "This vibration travels through the structure and can be heard as sound on other floors or in other rooms. The solution is to separate the source from the structure with elastic elements.",
    ),
    related: ["takoz-nasil-calisir", "celik-karkas-ses-sorunu", "dogal-frekans"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "takoz-nasil-calisir",
    category: "vibration",
    question: t("Takoz nasıl çalışır?", "How does an anti-vibration mount work?"),
    shortAnswer: t(
      "Takoz (titreşim izolatörü), makine ile taşıyıcı yapı arasına konan elastik bir elemandır.",
      "An anti-vibration mount (vibration isolator) is an elastic element placed between a machine and the supporting structure.",
    ),
    details: t(
      "Makine titreşimi takoza girer, takoz bunu yapıya aktarmak yerine büyük kısmını tutar. Titreşim, ancak makinenin çalışma frekansı takozun doğal frekansının yaklaşık 1,4 katını (√2) aştığında azalmaya başlar. Uygulamada bu oran genellikle 3 ve üzeri hedeflenir. Oran 1’e yaklaşırsa rezonans oluşur ve titreşim azalmak yerine büyür. Bu yüzden takoz seçimi makine ağırlığı ve devrine göre hesaplanır, tahminle yapılmaz.",
      "The machine’s vibration enters the mount, and instead of passing it on to the structure the mount holds back most of it. Vibration only starts to decrease once the machine’s operating frequency exceeds about 1.4 times (√2) the mount’s natural frequency. In practice, a ratio of 3 or more is usually targeted. If the ratio approaches 1, resonance occurs and the vibration grows instead of decreasing. That is why mounts are selected by calculation, based on the machine’s weight and speed, not by guesswork.",
    ),
    related: ["dogal-frekans", "elastomerik-yayli-takoz-farki", "yapisal-titresim"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "elastomerik-yayli-takoz-farki",
    category: "vibration",
    question: t("Elastomerik takoz ile yaylı takoz arasındaki fark nedir?", "What is the difference between elastomeric and spring mounts?"),
    shortAnswer: t(
      "Elastomerik (kauçuk benzeri) takozlar küçük ve ekonomiktir, genellikle orta ve yüksek frekanslı titreşim için uygundur.",
      "Elastomeric (rubber-like) mounts are small and economical, and generally suit medium- and high-frequency vibration.",
    ),
    details: t(
      "Sağladıkları sehim sınırlıdır. Yaylı takozlar büyük sehim sağlar. Düşük doğal frekans gerektiğinde, özellikle düşük devirli ve ağır ekipmanlarda kullanılır. Çelik yaylar yüksek frekanslı sesi iletebildiği için yayın altına genellikle elastomer ped eklenir. Hangisinin uygun olduğu makine ve ortam hesabıyla belirlenir.",
      "The deflection they provide is limited. Spring mounts provide large deflection. They are used when a low natural frequency is needed, especially for slow-running, heavy equipment. Because steel springs can transmit high-frequency sound, an elastomer pad is usually added under the spring. Which one suits is determined by calculation for the machine and its environment.",
    ),
    related: ["takoz-nasil-calisir", "dogal-frekans", "yapisal-titresim"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "dogal-frekans",
    category: "vibration",
    question: t("Doğal frekans nedir?", "What is natural frequency?"),
    shortAnswer: t(
      "Bir sistemin serbest bırakıldığında kendiliğinden salındığı frekanstır.",
      "It is the frequency at which a system oscillates by itself when released.",
    ),
    details: t(
      "Bir takozun doğal frekansı düştükçe, makinenin titreşimini daha iyi ayırır. Ancak çalışma frekansına çok yakın olursa sistem rezonansa girer ve titreşim büyür. Bu yüzden hesap şarttır.",
      "The lower a mount’s natural frequency, the better it isolates the machine’s vibration. But if it is too close to the operating frequency, the system resonates and the vibration grows. That is why calculation is essential.",
    ),
    related: ["takoz-nasil-calisir", "rezonans-bosluk-rezonansi", "elastomerik-yayli-takoz-farki"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "hafif-celik-ses-yalitimi",
    category: "building-types",
    question: t("Hafif çelik yapıda ses yalıtımı neden daha zordur?", "Why is sound insulation harder in light steel buildings?"),
    shortAnswer: t(
      "Hafif çelik (LGSF) yapılarda duvar ve döşeme daha az kütleye sahiptir.",
      "In light steel (LGSF) buildings, walls and floors have less mass.",
    ),
    details: t(
      "Kütle az olunca özellikle düşük frekanslı sesler ve darbe sesi daha kolay geçer. Çözüm, kütleyi çok katlı kaplamayla artırmak, profilleri ayrıştırmak, boşluğu mineral yünle doldurmak ve elastik bağlantılar kullanmaktır.",
      "With little mass, low-frequency sounds and impact sound in particular pass through more easily. The solution is to increase mass with multi-layer boarding, decouple the studs, fill the cavity with mineral wool and use elastic connections.",
    ),
    related: ["dusuk-frekans-bas-sesler", "kutle-yay-kutle", "bosluga-mineral-yun"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "betonarme-ses-duyulur",
    category: "building-types",
    question: t("Betonarme yapıda neden hâlâ ses duyulur?", "Why can sound still be heard in a reinforced concrete building?"),
    shortAnswer: t(
      "Betonarme kütle olarak yüksek olduğu için havadan gelen sesi iyi tutar.",
      "Because reinforced concrete has high mass, it holds back airborne sound well.",
    ),
    details: t(
      "Ancak yapı sertliği nedeniyle darbe ve titreşim sesi yapı boyunca kolayca yayılır. Ayrıca tesisat, priz kutuları ve kapı/pencere gibi zayıf noktalar sesi geçirir.",
      "But because the structure is rigid, impact and vibration noise spread easily through it. In addition, weak points such as services, socket boxes and doors/windows let sound through.",
    ),
    related: ["ayak-sesi-nasil-azaltilir", "kapi-pencere-havalandirma-zayif-halka", "yapisal-titresim"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "gazbeton-tugla-farki",
    category: "building-types",
    question: t("Gazbeton ve tuğla arasında yalıtım farkı var mı?", "Is there an insulation difference between AAC and brick?"),
    shortAnswer: t(
      "Gazbeton hafif olduğu için aynı kalınlıkta tuğla ya da betona göre havadan gelen ses yalıtımı genelde daha düşüktür.",
      "Because autoclaved aerated concrete (AAC) is light, its airborne sound insulation is generally lower than brick or concrete of the same thickness.",
    ),
    details: t(
      "Derz ve ek yerlerinin iyi kapatılması çok önemlidir. Hangisinin uygun olduğu duvar kalınlığına, sıvaya ve kaplamaya bağlıdır.",
      "Sealing the mortar joints and seams well is very important. Which one suits depends on the wall thickness, plaster and finish.",
    ),
    related: ["kutle-yasasi", "kapi-pencere-havalandirma-zayif-halka", "betonarme-ses-duyulur"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "celik-karkas-ses-sorunu",
    category: "building-types",
    question: t("Ağır çelik karkas yapılarda sorun nerede çıkar?", "Where do problems arise in heavy steel frame buildings?"),
    shortAnswer: t(
      "Çelik elemanlar sesi ve titreşimi çok iyi iletir.",
      "Steel members transmit sound and vibration very well.",
    ),
    details: t(
      "Bu yüzden makine, asansör ya da ayak sesi gibi kaynaklardan gelen titreşim, yapının başka bölgelerinde duyulabilir. Elastik mesnet, yüzer döşeme ve ayrık tavan gibi çözümler kullanılır.",
      "So vibration from sources such as machines, lifts or footsteps can be heard in other parts of the building. Solutions such as elastic bearings, floating floors and decoupled ceilings are used.",
    ),
    related: ["yapisal-titresim", "yuzer-doseme-nedir", "takoz-nasil-calisir"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "ses-olcumu-nasil-yapilir",
    category: "measurement",
    question: t("Ses ölçümü nasıl yapılır?", "How is sound measured?"),
    shortAnswer: t(
      "Havadan gelen ses için bir odada hoparlörle kontrollü bir test sesi çalınır, hem bu odada hem bitişik odada ses seviyesi ölçülür.",
      "For airborne sound, a controlled test sound is played through a loudspeaker in one room, and the sound level is measured both in this room and in the adjacent room.",
    ),
    details: t(
      "İki seviye arasındaki fark, alıcı odanın yankı süresine göre düzeltilir. Darbe sesi için standart bir darbe makinesi üst katta çalıştırılır, alt katta ses seviyesi ölçülür ve yine yankı süresine göre düzeltilir. Sahada bu ölçümler TS EN ISO 16283-1 (havadan gelen ses) ve TS EN ISO 16283-2 (darbe sesi) standartlarına göre yapılır. Sonuçlar TS EN ISO 717-1 ve 717-2’ye göre tek sayıya çevrilir. Yalıtım işinden önce ve sonra aynı noktalardan ölçüm alınarak sonuç karşılaştırılır. Yerinde ölçümlerimizi 1. sınıf ses ölçüm cihazlarıyla yapıyoruz. Resmî belge gereken durumlarda ölçüm, TÜRKAK akreditasyonlu laboratuvar ortaklarımızla yapılır.",
      "The difference between the two levels is corrected for the reverberation time of the receiving room. For impact sound, a standard tapping machine is run on the floor above, the sound level is measured on the floor below, and again corrected for reverberation time. On site, these measurements are carried out according to TS EN ISO 16283-1 (airborne sound) and TS EN ISO 16283-2 (impact sound). The results are converted into a single number according to TS EN ISO 717-1 and 717-2. The result is compared by measuring at the same points before and after the insulation work. We carry out our on-site measurements with class 1 sound measuring instruments. Where an official document is required, the measurement is carried out with our TÜRKAK-accredited laboratory partners.",
    ),
    related: ["rw-dntw-lntw-gostergeler", "yanki-suresi", "olcum-cihazlari"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "rw-dntw-lntw-gostergeler",
    category: "measurement",
    question: t("Rw, DnT,w, L’nT,w gibi göstergeler nedir?", "What are indicators such as Rw, DnT,w and L’nT,w?"),
    shortAnswer: t(
      "Bunlar yalıtım performansını tek sayıyla ifade eder.",
      "They express insulation performance as a single number.",
    ),
    details: t(
      "Rw, bir yapı elemanının (duvar, döşeme) laboratuvarda ölçülen havadan ses yalıtımıdır, yüksek değer iyidir. DnT,w, sahada iki oda arasında ölçülen havadan ses yalıtımıdır, yüksek değer iyidir. L’nT,w, sahada üst kattan alt kata ölçülen darbe sesi seviyesidir, düşük değer iyidir. Laboratuvar ve saha değerleri birbirinin yerine kullanılamaz, çünkü sahada yan yollardan geçen ses sonucu düşürür. Türkiye’de yönetmelik, bölme elemanları için DnT,A veya DnT,50, döşemeler için L’nT,w veya L’nT,50 göstergelerini kullanır.",
      "Rw is the airborne sound insulation of a building element (wall, floor) measured in the laboratory; a higher value is better. DnT,w is the airborne sound insulation measured on site between two rooms; a higher value is better. L’nT,w is the impact sound level measured on site from the floor above to the floor below; a lower value is better. Laboratory and field values cannot be used interchangeably, because on site sound travelling through flanking paths lowers the result. In Türkiye, the regulation uses the DnT,A or DnT,50 indicators for separating elements and L’nT,w or L’nT,50 for floors.",
    ),
    related: ["ses-olcumu-nasil-yapilir", "ses-yalitimi-yonetmeligi", "yanki-suresi"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "akredite-olcum",
    category: "measurement",
    question: t("Akredite ölçüm nedir, ne zaman gerekir?", "What is an accredited measurement, and when is it needed?"),
    shortAnswer: t(
      "Akredite ölçüm, ölçümü yapan laboratuvarın yeterliliğinin bağımsız bir kuruluşça belgelendiği ölçümdür.",
      "An accredited measurement is one where the competence of the laboratory performing it is certified by an independent body.",
    ),
    details: t(
      "Türkiye’de akreditasyonu TÜRKAK verir, deney ve ölçüm laboratuvarları için temel standart TS EN ISO/IEC 17025’tir. Hukuki uyuşmazlık, yönetmelik ya da şartname gereği resmî belge gereken durumlarda istenir. Çoğu yalıtım kararı için yerinde ölçüm yeterlidir. Akredite ölçüm gerekiyorsa TÜRKAK akreditasyonlu laboratuvar ortaklarımızla ölçümü birlikte planlarız.",
      "In Türkiye, accreditation is granted by TÜRKAK; the basic standard for testing and measurement laboratories is TS EN ISO/IEC 17025. It is required when an official document is needed because of a legal dispute, a regulation or a specification. For most insulation decisions, an on-site measurement is enough. If an accredited measurement is needed, we plan it together with our TÜRKAK-accredited laboratory partners.",
    ),
    related: ["olcum-cihazlari", "ses-olcumu-nasil-yapilir", "ses-yalitimi-yonetmeligi"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "olcum-cihazlari",
    category: "measurement",
    question: t("Ölçümde hangi cihazlar kullanılır?", "What instruments are used for measurement?"),
    shortAnswer: t(
      "Yerinde ölçümlerimizi 1. sınıf ses seviye ölçerlerle yapıyoruz.",
      "We carry out our on-site measurements with class 1 sound level meters.",
    ),
    details: t(
      "1. sınıf, IEC 61672-1 sınıflandırmasında doğruluk ve frekans aralığı toleransları daha sıkı olan cihaz sınıfıdır ve bina akustiği ölçümlerinde kullanılır. Resmî belge gereken durumlarda ölçüm, TÜRKAK akreditasyonlu laboratuvar ortaklarımızla yapılır.",
      "Class 1 is the instrument class in the IEC 61672-1 classification with tighter tolerances for accuracy and frequency range, and it is used for building acoustics measurements. Where an official document is required, the measurement is carried out with our TÜRKAK-accredited laboratory partners.",
    ),
    related: ["ses-olcumu-nasil-yapilir", "akredite-olcum", "desibel-nedir"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "ses-yalitimi-yonetmeligi",
    category: "measurement",
    question: t("Binalarda ses yalıtımı için yönetmelik var mı?", "Is there a regulation on sound insulation in buildings?"),
    shortAnswer: t(
      "Evet. Türkiye’de ilgili düzenleme “Binaların Gürültüye Karşı Korunması Hakkında Yönetmelik”tir (Çevre, Şehircilik ve İklim Değişikliği Bakanlığı).",
      "Yes. In Türkiye, the relevant rule is the “Regulation on the Protection of Buildings against Noise” (Binaların Gürültüye Karşı Korunması Hakkında Yönetmelik, Ministry of Environment, Urbanisation and Climate Change).",
    ),
    details: t(
      "Konut, okul, hastane, büro gibi bina işlevlerine göre bölme elemanlarında en düşük havadan ses yalıtımını, döşemelerde en yüksek darbe sesi seviyesini belirler. Yeni yapılacak binalarda en az C akustik performans sınıfı istenir. Sınır değerleri bina işlevine göre değişir, güncel metin Mevzuat Bilgi Sistemi’nde (mevzuat.gov.tr) yayımlanır.",
      "According to building use, such as housing, schools, hospitals and offices, it sets the minimum airborne sound insulation for separating elements and the maximum impact sound level for floors. New buildings are required to achieve at least acoustic performance class C. Limit values vary with building use; the current text is published in the Legislation Information System (mevzuat.gov.tr).",
    ),
    related: ["rw-dntw-lntw-gostergeler", "akredite-olcum", "ses-olcumu-nasil-yapilir"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "uygulama-suresi-tasinma",
    category: "process",
    question: t("Yalıtım uygulaması ne kadar sürer, evden taşınmam gerekir mi?", "How long does the installation take, and do I need to move out?"),
    shortAnswer: t(
      "Süre yapıya ve kapsama göre değişir.",
      "The duration depends on the building and the scope.",
    ),
    details: t(
      "Bazı işler dolu evde, bazıları (döşeme sökümü gibi) boşaltılmış alanda yapılır. Keşifte net bilgi veririz.",
      "Some work is done in a furnished home, some (such as removing a floor) in an emptied space. We give clear information during the survey.",
    ),
    related: ["fiyat-nasil-belirlenir", "gonderilecek-bilgiler", "yalitim-oda-yuksekligi-alani"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "fiyat-nasil-belirlenir",
    category: "process",
    question: t("Fiyat nasıl belirlenir?", "How is the price determined?"),
    shortAnswer: t(
      "Fiyat, mekânın büyüklüğüne, yapı tipine, ses türüne, istenen yalıtım seviyesine ve uygulama zorluğuna göre keşif sonrası belirlenir.",
      "The price is determined after the survey, based on the size of the space, the building type, the type of sound, the desired insulation level and how difficult the installation is.",
    ),
    details: t(
      "Telefonda sabit fiyat verilmez, çünkü yapıyı görmeden doğru hesap yapılamaz. Ücretsiz ön analiz ile süreci başlatabilirsiniz.",
      "No fixed price is given over the phone, because an accurate calculation cannot be made without seeing the building. You can start the process with the free pre-analysis.",
    ),
    related: ["gonderilecek-bilgiler", "uygulama-suresi-tasinma", "ses-tamamen-kesilir-mi"],
    updatedAt: UPDATED_AT,
  },
  {
    slug: "gonderilecek-bilgiler",
    category: "process",
    question: t("Hangi bilgileri ve fotoğrafı göndermem gerekir?", "What information and photos should I send?"),
    shortAnswer: t(
      "Sorunun nerede ve ne zaman olduğu, kaç katlı bir binada olduğunuz ve yapı tipi (biliyorsanız), ilgili odanın birkaç fotoğrafı yeterli.",
      "Where and when the problem happens, how many floors your building has and the building type (if you know it), plus a few photos of the room concerned are enough.",
    ),
    details: t(
      "Bilmediğiniz noktaları keşifte biz belirleriz.",
      "We determine the points you do not know during the survey.",
    ),
    related: ["fiyat-nasil-belirlenir", "uygulama-suresi-tasinma", "ses-olcumu-nasil-yapilir"],
    updatedAt: UPDATED_AT,
  },
];
