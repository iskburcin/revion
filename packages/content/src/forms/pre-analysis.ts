import {
  BUILDING_TYPES,
  CONTACT_CHANNELS,
  NOISE_TYPES,
  PRE_ANALYSIS_FIELDS as F,
  URGENCY_LEVELS,
  type ContactChannel,
  type DoorId,
  type FieldDefinitionInput,
  type FormDefinitionInput,
  type LocalizedString,
  type UrgencyLevel,
} from '@revion/schemas';
import { doors } from '../doors';
import { t } from '../helpers';
import { buildingTypeLabels, buildingTypeUnknownHint, noiseTypeLabels } from '../taxonomy';
import { noiseTypeGuide, soundMeterGuide, structureGuide, UNSURE } from './shared';

/**
 * The shared 3-step pre-analysis form (brief v3 §8, 13-D; ADR-0018).
 *   1. Durum: scenario (from the door), noise type (§4.5), building type (§6).
 *   2. Ayrıntı: short description, optional one-tap diagnosis questions, files, m², floor.
 *   3. İletişim: name, phone, channel (+ e-mail only for e-mail), city, urgency, KVKK.
 * Required: only name, phone, city and KVKK consent (client default S29).
 * Every door gets the same form; only the scenario list and upload policy differ.
 */

/** Bumped from the old door-specific forms (v1); a v1 draft is discarded on load. */
const VERSION = 2;

const channelLabels: Record<ContactChannel, LocalizedString> = {
  phone: t('Telefon', 'Phone'),
  whatsapp: t('WhatsApp', 'WhatsApp'),
  email: t('E-posta', 'E-mail'),
};

const urgencyLabels: Record<UrgencyLevel, LocalizedString> = {
  'this-week': t('Bu hafta', 'This week'),
  'this-month': t('Bu ay', 'This month'),
  'no-rush': t('Acelem yok', 'No rush'),
};

function situationStep(door: DoorId) {
  const problems = doors.find((d) => d.id === door)?.problems ?? [];
  return {
    id: 'situation',
    title: t('Sorun nerede, nasıl bir ses?', 'Where is the problem, what kind of noise?'),
    description: t(
      'Bir önceki sayfada seçtikleriniz burada dolu gelir; isterseniz değiştirin. Hepsi isteğe bağlı.',
      'What you chose on the previous page is filled in here; change it if you like. All optional.',
    ),
    fields: [
      {
        id: F.scenario,
        type: 'choice',
        label: t('Durumunuz hangisine yakın?', 'Which is closest to your situation?'),
        options: [
          ...problems.map((p) => ({ value: p.id, label: p.title })),
          { value: 'other', label: t('Başka bir durum', 'Something else') },
        ],
      },
      {
        id: F.noiseType,
        type: 'choice',
        label: t('Ne tür ses?', 'What kind of noise?'),
        guide: noiseTypeGuide,
        options: NOISE_TYPES.map((id) => ({ value: id, label: noiseTypeLabels[id] })),
      },
      {
        id: F.buildingType,
        type: 'choice',
        label: t('Yapınız hangisi?', 'Which is your building?'),
        guide: structureGuide,
        options: BUILDING_TYPES.map((id) => ({
          value: id,
          label: buildingTypeLabels[id],
          ...(id === 'unknown' ? { hint: buildingTypeUnknownHint } : {}),
        })),
      },
    ] satisfies FieldDefinitionInput[],
  };
}

function detailsStep(policyId: string) {
  return {
    id: 'details',
    title: t('Sorunu biraz anlatın', 'Tell us a little more'),
    description: t(
      'Hepsi isteğe bağlı. Kısa sorular, sorunun havadan mı, darbeyle mi, yapıdan mı geldiğini anlamamıza yardım eder.',
      'All optional. The short questions help us tell whether the noise comes through the air, from impact or through the structure.',
    ),
    fields: [
      {
        id: 'description',
        type: 'textarea',
        label: t('Kısa açıklama', 'Short description'),
        placeholder: t('ör. Üst kattan gece ayak sesi geliyor, en çok yatak odasında.', 'e.g. Footsteps from upstairs at night, mostly in the bedroom.'),
        maxLength: 1500,
        // Free text can contain names or addresses.
        pii: true,
      },
      {
        id: 'whenHeard',
        type: 'choice',
        label: t('Ses ne zaman duyuluyor?', 'When do you hear it?'),
        options: [
          { value: 'day', label: t('Gündüz', 'Daytime') },
          { value: 'night', label: t('Gece', 'At night') },
          { value: 'constant', label: t('Sürekli', 'All the time') },
          { value: 'intermittent', label: t('Ara ara', 'On and off') },
        ],
      },
      {
        id: 'character',
        type: 'choice',
        label: t('Sesin karakteri nasıl?', 'What is the sound like?'),
        options: [
          { value: 'speech', label: t('Konuşma anlaşılıyor', 'I can understand speech') },
          { value: 'hum-bass', label: t('Uğultu / bas', 'Hum / bass') },
          { value: 'thud', label: t('Tok darbe ya da kapı çarpması', 'Thuds or doors slamming') },
          { value: 'machine', label: t('Makine sesi', 'Machine noise') },
        ],
      },
      {
        id: 'direction',
        type: 'choice',
        multiple: true,
        label: t('Ses nereden geliyor?', 'Where does it come from?'),
        options: [
          { value: 'above', label: t('Üstten', 'Above') },
          { value: 'side', label: t('Yandan', 'Side') },
          { value: 'below', label: t('Alttan', 'Below') },
          { value: 'outside', label: t('Dışarıdan', 'Outside') },
          { value: 'plant-room', label: t('Makine dairesinden', 'Plant room') },
        ],
      },
      {
        id: 'attachments',
        type: 'files',
        label: t('Sorunu gösteren fotoğraf, video ya da ses kaydı ekleyin', 'Add a photo, video or sound recording of the problem'),
        help: t(
          'Ses kaydı ölçüm yerine geçmez; yalnızca sesin karakterini anlamamız içindir.',
          'A sound recording does not replace a measurement; it only helps us understand the character of the noise.',
        ),
        guide: soundMeterGuide,
        policyId,
        // Photos/videos may contain faces, addresses and GPS metadata.
        pii: true,
      },
      { id: 'area', type: 'number', label: t('Yaklaşık alan', 'Approximate area'), unit: 'm²', min: 1, max: 2_000_000 },
      {
        id: 'floor',
        type: 'text',
        label: t('Kat bilgisi', 'Floor'),
        placeholder: t('ör. 5 katlı binanın 3. katı', 'e.g. 3rd floor of a 5-storey building'),
        maxLength: 120,
      },
      {
        id: 'buildingAge',
        type: 'choice',
        label: t('Yapı yılı', 'Building age'),
        options: [
          { value: 'new', label: t('0–5 yıl', '0–5 years') },
          { value: 'mid', label: t('5–20 yıl', '5–20 years') },
          { value: 'old', label: t('20 yıldan eski', 'Over 20 years') },
          { ...UNSURE, label: buildingTypeLabels.unknown },
        ],
      },
      {
        id: 'floorType',
        type: 'text',
        label: t('Döşeme tipi', 'Floor construction'),
        placeholder: t('Biliyorsanız; bilmiyorsanız boş bırakın', 'If you know it; otherwise leave blank'),
        maxLength: 120,
      },
    ] satisfies FieldDefinitionInput[],
  };
}

function contactStep(withCompany: boolean) {
  const fields: FieldDefinitionInput[] = [];
  if (withCompany) {
    fields.push({ id: 'company', type: 'text', label: t('Firma adı', 'Company name'), maxLength: 150 });
  }
  fields.push(
    { id: 'fullName', type: 'text', label: t('Adınız soyadınız', 'Full name'), maxLength: 120, required: true, pii: true },
    { id: 'phone', type: 'tel', label: t('Telefon', 'Phone'), placeholder: t('05xx xxx xx xx', '+90 5xx xxx xx xx'), required: true, pii: true },
    {
      id: F.channel,
      type: 'choice',
      label: t('Size nasıl ulaşalım?', 'How should we reach you?'),
      options: CONTACT_CHANNELS.map((id) => ({ value: id, label: channelLabels[id] })),
    },
    // S26: only when e-mail is the preferred channel; optional.
    { id: F.email, type: 'email', label: t('E-posta', 'E-mail'), pii: true, showIf: { field: F.channel, equals: 'email' } },
    { id: 'city', type: 'text', label: t('İl / ilçe', 'City / district'), maxLength: 80, required: true },
    {
      id: F.urgency,
      type: 'choice',
      label: t('Ne kadar acil?', 'How urgent is it?'),
      options: URGENCY_LEVELS.map((id) => ({ value: id, label: urgencyLabels[id] })),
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
    },
  );
  return {
    id: 'contact',
    title: t('Size nasıl dönelim?', 'How should we get back to you?'),
    description: t('Yalnızca ad, telefon ve il/ilçe zorunlu.', 'Only name, phone and city are required.'),
    fields,
  };
}

interface PreAnalysisOptions {
  readonly id: string;
  readonly door: DoorId;
  /** Upload policy in `@revion/storage` (file kinds per door). */
  readonly policyId: string;
  /** Business doors ask for an optional company name. */
  readonly company?: boolean;
}

export function preAnalysisForm({ id, door, policyId, company = false }: PreAnalysisOptions) {
  return {
    id,
    door,
    version: VERSION,
    steps: [situationStep(door), detailsStep(policyId), contactStep(company)],
  } satisfies FormDefinitionInput;
}

// Form ids stay as they are so door `formId`s and CMS form keys keep working.
export const homeownersForm = preAnalysisForm({ id: 'homeowners-v1', door: 'homeowners', policyId: 'homeowners' });
export const mechanicalForm = preAnalysisForm({ id: 'mechanical-v1', door: 'mechanical', policyId: 'mechanical', company: true });
export const projectsForm = preAnalysisForm({ id: 'projects-v1', door: 'projects', policyId: 'projects', company: true });
export const engineeringForm = preAnalysisForm({ id: 'engineering-v1', door: 'engineering', policyId: 'engineering', company: true });
export const commercialForm = preAnalysisForm({ id: 'commercial-v1', door: 'commercial', policyId: 'commercial', company: true });

/** Every door's form, in door order (seed, static repository). */
export const preAnalysisForms = [homeownersForm, mechanicalForm, projectsForm, engineeringForm, commercialForm];
