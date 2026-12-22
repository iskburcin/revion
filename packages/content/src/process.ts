import type { WorkProcessInput } from '@zarf/schemas';
import { t } from './helpers';

/**
 * The 7-step process (brief §6.3) and the measurement and performance approach (brief §7).
 * The only source: the home page diagram shows `title` + `summary`, `/nasil-calisiyoruz`
 * adds `detail` + `output`, the service pages reuse the titles (ADR-0025).
 * Brand doc §3: ZARF is not accredited, and its own checks are never called a report.
 * TODO(abi): confirm the outputs, that preliminary checks are part of the survey, and the working
 * relationship with accredited bodies.
 */
export const workProcess: WorkProcessInput = {
  phases: {
    understand: t('Tanım ve analiz', 'Definition and analysis'),
    design: t('Tasarım ve proje', 'Design and specification'),
    deliver: t('Uygulama ve kontrol', 'Installation and checks'),
  },
  steps: [
    {
      id: 'define',
      phase: 'understand',
      title: t('İhtiyaç ve problem tanımı', 'Need and problem definition'),
      summary: t('İhtiyacın ve problemin tanımlanması', 'Defining the need and the problem'),
      detail: t(
        'Sesin ya da titreşimin nerede, ne zaman ve nasıl duyulduğunu, mekânın kullanımını ve beklentinizi dinleriz. Ön değerlendirme formundaki yanıtlar, fotoğraf ve videolar bu adımı hızlandırır.',
        'We listen to where, when and how the noise or vibration is noticed, how the space is used and what you expect. Your answers in the assessment form, photos and videos speed this step up.',
      ),
      output: t('Problemin ve beklentinin netleşmesi', 'A clear picture of the problem and the expectation'),
    },
    {
      id: 'assess',
      phase: 'understand',
      title: t('Ön değerlendirme', 'Preliminary assessment'),
      summary: t('Ön değerlendirme ve gerektiğinde yerinde keşif', 'Preliminary assessment and, where needed, an on-site survey'),
      detail: t(
        'Olası kaynağı ve iletim yollarını belirler, uzaktan netleşmeyen noktalar için yerinde keşif yaparız. Keşifte ses köprülerine, tesisat geçişlerine ve taşıyıcı sisteme bakarız.',
        'We identify the likely source and transmission paths and visit the site for whatever cannot be settled remotely. During the survey we look at sound bridges, service penetrations and the structural system.',
      ),
      output: t('Kaynak ve iletim yolu değerlendirmesi, ölçüm gerekip gerekmediği', 'An assessment of source and paths, and whether a measurement is needed'),
    },
    {
      id: 'measure',
      phase: 'understand',
      conditional: true,
      title: t('Ölçüm ve analiz', 'Measurement and analysis'),
      summary: t(
        'Gerekli durumlarda uygun uzman veya akredite ölçüm kuruluşlarıyla ölçüm ve analiz',
        'Where required, measurement and analysis with suitable specialists or accredited measurement bodies',
      ),
      detail: t(
        'Resmî belge gerekiyorsa ölçümü, ilgili kapsamda akredite bağımsız bir kuruluş yapar. Sayısal hedef ya da sözleşmede doğrulama gerekiyorsa ölçümü, kapsamı uygun bir uzman ya da akredite kuruluş yapar. Her projede gerekmez.',
        'If an official document is needed, an independent body accredited for that scope carries out the measurement. For a numerical target or contractual verification, a specialist or accredited body with the right scope does. Not every project needs it.',
      ),
      output: t('Ölçüm verisi ya da kuruluşun kendi raporu', 'Measurement data or the body’s own report'),
    },
    {
      id: 'design',
      phase: 'design',
      title: t('Sistem tasarımı', 'System design'),
      summary: t('Teknik çözümün ve sistem detaylarının oluşturulması', 'Developing the technical solution and the system details'),
      detail: t(
        'Katman kurgusunu, izolatör ve bağlantı seçimini yapıya, kaynağa ve hedefe göre oluştururuz. Eklenen yük, yükseklik kaybı, havalandırma ve bakım erişimi bu aşamada çözülür. Sistem ve kapsam netleştiğinde yazılı teklif hazırlanır; uygulama, onayınız ve sözleşmeden sonra başlar.',
        'We work out the layer build-up, isolators and fixings for the building, the source and the target. Added load, loss of height, ventilation and maintenance access are resolved at this stage. Once the system and scope are clear, a written quotation is prepared; installation starts after your approval and the contract.',
      ),
      output: t('Sistem kesitleri ve bağlantı detayları', 'System sections and connection details'),
    },
    {
      id: 'specify',
      phase: 'design',
      title: t('Projelendirme', 'Specification'),
      summary: t('Projelendirme, teknik şartname ve mahal listesi hazırlığı', 'Design drawings, technical specification and room schedule'),
      detail: t(
        'Hangi mahalde hangi sistemin uygulanacağını, malzeme özelliklerini ve uygulama kurallarını yazılı hâle getiririz. Projelendirme, üstlendiğimiz uygulamanın parçasıdır.',
        'We put in writing which system goes in which room, the material properties and the installation rules. The specification is part of the work we take on.',
      ),
      output: t('Uygulama çizimleri, teknik şartname ve mahal listesi', 'Working drawings, technical specification and room schedule'),
    },
    {
      id: 'install',
      phase: 'deliver',
      title: t('Uygulama', 'Installation'),
      summary: t('Uygulama ve saha koordinasyonu', 'Installation and site coordination'),
      detail: t(
        'İş programını işletmenin ya da evin düzenine göre planlar, elektrik, tesisat ve inşaat ekipleriyle koordine ederiz. Kapanacak detayları üstü örtülmeden önce kontrol ederiz.',
        'We plan the programme around the business or the household and coordinate with the electrical, services and building trades. Details that will be covered are checked before they are closed.',
      ),
      output: t('Uygulanmış sistem ve kontrol edilmiş detaylar', 'The installed system and checked details'),
    },
    {
      id: 'verify',
      phase: 'deliver',
      title: t('Kontrol', 'Checks'),
      summary: t('İşin kapsamına uygun kontrol ve performans değerlendirmesi', 'Checks and performance assessment suited to the scope of work'),
      detail: t(
        'Uygulamayı tasarımla karşılaştırırız. Sözleşmede ölçümle doğrulama yer alıyorsa ölçüm, baştan belirlenen koşullarda yapılır.',
        'We compare the installation with the design. If the contract includes verification by measurement, it is carried out under the conditions agreed at the start.',
      ),
      output: t('Kontrol sonucu ve varsa ölçüm değerlendirmesi', 'The result of the checks and, where included, the measurement assessment'),
    },
  ],
  measurement: {
    statement: t(
      'ZARF Akustik akredite bir ölçüm kuruluşu değildir. Akredite ölçüm gereken projelerde, ilgili ölçüm kapsamında akredite bağımsız kuruluşlarla çalışırız; rapor o kuruluşun adıyla düzenlenir.',
      'ZARF Akustik is not an accredited measurement body. Where a project needs an accredited measurement, we work with independent bodies accredited for that scope, and the report is issued in their name.',
    ),
    types: [
      {
        kind: 'preliminary',
        title: t('Ön inceleme ve ön ölçüm', 'Preliminary survey and preliminary checks'),
        who: t('Keşif sırasında ZARF Akustik', 'ZARF Akustik, during the survey'),
        use: t(
          'Kaynağı ve baskın iletim yolunu anlamak, çözümün yönünü ve ölçüm ihtiyacını belirlemek.',
          'To understand the source and the dominant path, and to decide the direction of the solution and whether a measurement is needed.',
        ),
        limit: t(
          'Akredite ölçüm raporu değildir; resmî başvuruda ya da sözleşmedeki performansın kanıtı olarak kullanılmaz.',
          'It is not an accredited measurement report and is not used for official applications or as proof of contractual performance.',
        ),
      },
      {
        kind: 'accredited',
        title: t('Akredite ölçüm', 'Accredited measurement'),
        who: t('İlgili ölçüm kapsamında akredite, bağımsız kuruluş', 'An independent body accredited for that measurement scope'),
        use: t(
          'Resmî belge gereken durumlar, sayısal hedefin belirlenmesi ve uygulama sonrası doğrulama.',
          'Cases that need an official document, setting a numerical target, and verification after the work.',
        ),
        limit: t(
          'Yalnızca ölçülen yer, koşul ve kapsam için geçerlidir; başka bir mahal ya da yapı için sonuç sayılmaz.',
          'It is valid only for the place, conditions and scope measured; it is not a result for another room or building.',
        ),
      },
    ],
    principles: [
      {
        title: t('Önce başlangıç koşulları', 'Starting conditions first'),
        body: t(
          'Mevcut durum anlaşılmadan performans hedefi vermeyiz. Telefonda ya da fotoğraf üzerinden rakam söylemeyiz.',
          'We give no performance target before the existing situation is understood, and no figures over the phone or from a photo.',
        ),
      },
      {
        title: t('Hedef projeden çıkar', 'The target comes from the project'),
        body: t(
          'Ölçüm gerektiren projelerde teknik hedef ve performans kriteri, ölçüm ve değerlendirmeden sonra belirlenir.',
          'In projects that need measurement, the technical target and performance criterion are set after the measurement and assessment.',
        ),
      },
      {
        title: t('İki tür veri karışmaz', 'Two kinds of data, kept apart'),
        body: t(
          'Ön inceleme verisini akredite ölçüm gibi sunmayız; belgelerde hangisinin hangisi olduğunu yazarız.',
          'We do not present preliminary data as an accredited measurement; our documents say which is which.',
        ),
      },
      {
        title: t('Rapor değil, uygulama', 'Delivery, not paperwork'),
        body: t(
          'Akustik performans sınıfı hedeflenen projeleri uygulama kapsamıyla birlikte ele alırız. Yalnızca evrak ya da imza amaçlı rapor hizmeti ana işimiz değildir.',
          'We take on projects aiming for an acoustic performance class together with the installation. Report-only or signature-only services are not our main work.',
        ),
      },
    ],
    contract: [
      t('Performans kriteri ve hangi göstergeyle değerlendirileceği', 'The performance criterion and the indicator used to assess it'),
      t('Ölçüm koşulları: noktalar, ekipmanın çalışma durumu, arka plan gürültüsü', 'Measurement conditions: positions, operating state of the equipment, background noise'),
      t('Ölçümü kimin yapacağı ve ne zaman yapılacağı', 'Who carries out the measurement and when'),
      t('Sorumluluk sınırları: kapsam dışında kalan yüzeyler ve iletim yolları', 'Limits of responsibility: surfaces and paths outside the scope'),
    ],
  },
};
