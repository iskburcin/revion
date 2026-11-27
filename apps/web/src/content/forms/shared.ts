import type { FieldDefinitionInput, Guide } from '@revion/schemas';
import { t } from '../helpers';

/** Reusable guides and field groups shared by the door forms (DRY). */

export const noiseTypeGuide: Guide = {
  title: t('Ses türünü nasıl ayırt ederim?', 'How do I tell the noise type?'),
  body: t(
    'Konuşma, TV, müzik gibi havadan gelen sesler "hava doğuşlu"dur; duvara yaklaşınca artar. Ayak sesi, eşya çekme, asansör/hidrofor tıkırtısı gibi yapıya çarparak yayılan sesler "darbe/titreşim"dir; zeminde veya duvarda hissedebilirsiniz.',
    'Voices, TV or music travel through the air ("airborne") and get louder near the wall. Footsteps, dragged furniture or lift/pump knocks travel through the structure ("impact/vibration"); you can often feel them in the floor or wall.',
  ),
  blogSlug: 'darbe-sesi-ve-hava-dogusu-ses-farki',
};

export const wallTypeGuide: Guide = {
  title: t('Duvarımın tipini nasıl anlarım?', 'How do I find my wall type?'),
  body: t(
    'Duvara parmak eklemlerinizle vurun: tok ve sert bir ses betonarme/tuğla; boş ve tınlayan bir ses alçıpan ya da hafif bölme duvara işaret eder. Prizin kapağını açınca içi boşsa duvar büyük ihtimalle hafiftir.',
    'Knock on the wall with your knuckles: a dull, solid sound suggests concrete/brick; a hollow, ringing sound suggests plasterboard or a lightweight partition. A hollow cavity behind a socket cover also points to a light wall.',
  ),
  blogSlug: 'duvar-tipinizi-nasil-anlarsiniz',
};

export const structureGuide: Guide = {
  title: t('Yapı sistemi neden önemli?', 'Why does the structural system matter?'),
  body: t(
    'Betonarme yapılar kütlesi sayesinde sesi daha iyi keser; hafif ve ağır çelik yapılarda kütle azdır, bu yüzden ayrık (kütle-yay-kütle) katmanlarla tasarım gerekir.',
    'Concrete buildings block sound thanks to their mass; light and heavy steel buildings have little mass, so they need decoupled (mass-spring-mass) build-ups.',
  ),
  blogSlug: 'celik-ve-betonarme-yapilarda-ses-yalitimi',
};

export const dbGuide: Guide = {
  title: t('dB değerini nasıl ölçerim?', 'How do I measure dB?'),
  body: t(
    'Elinizde ölçüm yoksa boş bırakabilirsiniz. Ücretsiz bir telefon ses ölçer uygulamasıyla, kaynağa 1 metre mesafede ve en gürültülü anda dB(A) değerini not etmeniz yeterli bir ön bilgi olur.',
    'Leave it blank if you have no measurement. A free phone sound-meter app, held 1 m from the source at its loudest, gives a useful first dB(A) estimate.',
  ),
  blogSlug: 'endustriyel-gurultu-ve-ses-basinci',
};

export const UNSURE = { value: 'unsure', label: t('Emin değilim', "I'm not sure") } as const;

export function filesStep(policyId: string, helpTr: string, helpEn: string) {
  return {
    id: 'evidence',
    title: t('Fotoğraf, video ve belgeler', 'Photos, videos and documents'),
    description: t(
      'İsteğe bağlı ama çok faydalı: sorunu görmemizi ve duymamızı sağlar.',
      'Optional but very helpful: it lets us see and hear the problem.',
    ),
    fields: [
      {
        id: 'attachments',
        type: 'files',
        label: t('Dosya ekleyin', 'Add files'),
        help: t(helpTr, helpEn),
        policyId,
        required: false,
        // Photos/videos may contain faces, addresses and GPS metadata.
        pii: true,
      },
      {
        id: 'details',
        type: 'textarea',
        label: t('Eklemek istedikleriniz', 'Anything else?'),
        maxLength: 1500,
        required: false,
        pii: true,
      },
    ] satisfies FieldDefinitionInput[],
  };
}

interface ContactOptions {
  readonly company?: boolean;
  readonly companyRequired?: boolean;
  /** Door-specific fields inserted right after the company field (e.g. role). */
  readonly extraFields?: readonly FieldDefinitionInput[];
}

export function contactStep(options: ContactOptions = {}) {
  const fields: FieldDefinitionInput[] = [];
  if (options.company) {
    fields.push({
      id: 'company',
      type: 'text',
      label: t('Firma adı', 'Company name'),
      maxLength: 150,
      required: options.companyRequired ?? false,
      pii: false,
    });
  }
  fields.push(...(options.extraFields ?? []));
  fields.push(
    { id: 'fullName', type: 'text', label: t('Adınız soyadınız', 'Full name'), maxLength: 120, required: true, pii: true },
    { id: 'phone', type: 'tel', label: t('Telefon', 'Phone'), placeholder: t('05xx xxx xx xx', '+90 5xx xxx xx xx'), required: true, pii: true },
    { id: 'email', type: 'email', label: t('E-posta', 'E-mail'), required: false, pii: true },
    { id: 'city', type: 'text', label: t('İl / ilçe', 'City / district'), maxLength: 80, required: true, pii: false },
    {
      id: 'preferredTime',
      type: 'choice',
      label: t('Sizi ne zaman arayalım?', 'When should we call you?'),
      required: false,
      pii: false,
      multiple: false,
      options: [
        { value: 'morning', label: t('Sabah', 'Morning') },
        { value: 'afternoon', label: t('Öğleden sonra', 'Afternoon') },
        { value: 'evening', label: t('Akşam', 'Evening') },
      ],
    },
    {
      id: 'kvkkConsent',
      type: 'consent',
      label: t(
        'KVKK Aydınlatma Metni’ni okudum; bilgilerimin talebimi değerlendirmek için işlenmesini kabul ediyorum.',
        'I have read the privacy notice and agree to my data being processed to handle my request.',
      ),
      documentHref: '/kvkk',
      required: true,
      pii: false,
    },
  );
  return {
    id: 'contact',
    title: t('İletişim bilgileri', 'Contact details'),
    description: t('Size dönüş yapabilmemiz için.', 'So we can get back to you.'),
    fields,
  };
}
