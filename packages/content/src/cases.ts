import type { CaseScenarioInput } from '@zarf/schemas';
import { t } from './helpers';

/**
 * "Örnek uygulama senaryoları" (brand doc §5.6, plan Ç6; ADR-0021): typical cases, not
 * real client projects. Wording stays "Tipik bir uygulamada…", with no client names,
 * places or measured figures. A real, permitted project becomes `kind: 'real'` ("Vaka
 * analizi") only once the owner records the client's permission (Z-S7).
 */
export const caseScenarios: CaseScenarioInput[] = [
  {
    slug: 'hidrofor-pompa-odasi',
    kind: 'illustrative',
    door: 'mechanical',
    order: 0,
    title: t('Konut binasında hidrofor ve pompa odası', 'Booster pump room in a residential building'),
    problem: t(
      'Tipik bir uygulamada bodrumdaki hidrofor devreye girip çıktıkça üst katlardaki dairelerde tık ve uğultu duyulur. Titreşim pompa kaidesi ve borular üzerinden yapıya geçer.',
      'In a typical case, each time the basement booster pump cycles, knocks and hum are heard in the flats above. The vibration enters the structure through the pump base and the pipes.',
    ),
    application: t(
      'Pompalar, ağırlık ve devire göre seçilen elastomerik ya da yaylı takozlar üzerine alınır, gerektiğinde atalet kaidesi eklenir. Pompa bağlantılarına esnek bağlantı, boru askılarına elastik askı uygulanır.',
      'The pumps are set on elastomeric or spring mounts chosen for their weight and speed, with an inertia base where needed. Flexible connectors go on the pump connections and resilient hangers on the pipework.',
    ),
    result: t(
      'Amaç, yapıya geçen titreşimi ve dairelerde duyulan sesi kontrol altına almaktır. Kapsamda varsa etkisi, uygulama öncesi ve sonrası ölçümle değerlendirilir.',
      'The aim is to bring the vibration entering the structure, and the noise heard in the flats, under control. Where it is in scope, the effect is assessed by measuring before and after the work.',
    ),
  },
  {
    slug: 'endustriyel-boru-ceketleme',
    kind: 'illustrative',
    door: 'mechanical',
    order: 1,
    title: t('Üretim tesisinde endüstriyel boru ceketleme', 'Industrial pipe lagging in a production plant'),
    problem: t(
      'Tipik bir üretim tesisinde proses ve buhar hatlarından yayılan ses, çalışma alanındaki gürültünün önemli bir kısmını oluşturur.',
      'In a typical production plant, noise radiated by process and steam lines makes up a large part of the noise in the working area.',
    ),
    application: t(
      'Hat boyunca boru çapına ve sıcaklığa uygun yutucu ve kütleli ceket katmanları uygulanır. Askı ve duvar geçişlerinde titreşimin yapıya geçişini azaltan ayrıştırma detayları kullanılır.',
      'Absorbent and heavy lagging layers suited to the pipe diameter and temperature are applied along the line. Hangers and wall penetrations get decoupling details that reduce vibration entering the structure.',
    ),
    result: t(
      'İş yeri gürültü maruziyet sınır değerlerinin sağlanmasına yönelik bir iyileştirme hedeflenir. Sonuç teknik olarak, kapsamda varsa ölçümle değerlendirilir.',
      'The work targets an improvement towards meeting workplace noise exposure limit values. The outcome is assessed technically and, where it is in scope, by measurement.',
    ),
  },
  {
    slug: 'konut-ust-kat-ayak-sesi',
    kind: 'illustrative',
    door: 'building',
    order: 2,
    title: t('Apartman dairesinde üst kat ayak sesi', 'Footsteps from upstairs in an apartment'),
    problem: t(
      'Tipik bir betonarme apartmanda üst kattan gelen topuk ve eşya düşme sesi, alt kattaki yatak odasında rahatsızlık yaratır.',
      'In a typical concrete apartment block, heel and dropped-object noise from upstairs disturbs the bedroom below.',
    ),
    application: t(
      'Üst katta uygulanabiliyorsa kenar bantlı yüzer şap, uygulanamıyorsa alt katta elastik askılı tavan kurulur. Ses köprüleri keşifte tespit edilip giderilir.',
      'Where the upstairs floor can be treated, a floating screed with edge strips is laid; otherwise a resiliently hung ceiling is built below. Sound bridges are found during the survey and removed.',
    ),
    result: t(
      'Darbe sesinin alt kata iletimini azaltmaya yönelik bir sistem kurulur. Sonuç yapıya ve uygulama koşullarına göre değişir; kapsamda varsa ölçümle değerlendirilir.',
      'A system aimed at reducing impact noise transmitted to the floor below is installed. The outcome depends on the building and site conditions and, where it is in scope, is assessed by measurement.',
    ),
  },
];
