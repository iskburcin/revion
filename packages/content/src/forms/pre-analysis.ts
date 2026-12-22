import {
  NOISE_TYPES,
  PRE_ANALYSIS_FIELDS as F,
  SPACE_TYPES,
  type DoorId,
  type FieldDefinitionInput,
  type FormDefinitionInput,
  type LocalizedString,
  type NoiseType,
  type ScenarioAnswers,
  type SpaceType,
  type Symptom,
} from '@zarf/schemas';
import { t } from '../helpers';
import { noiseTypeGuide, UNSURE } from './shared';

/**
 * The shared 3-stage pre-assessment form ("Ön değerlendirme"; brief §6.6, brand doc §5.7;
 * ADR-0018, reshaped 1:1 to the brief in ADR-0023).
 *   1. Proje: project type is the door (picked on /on-analiz, fixed on door pages),
 *      then space / facility type and the noise or vibration source.
 *   2. Belirti: the brief's symptom list, filtered by the source, with "Emin değilim".
 *   3. İletişim: name, phone, optional e-mail, city / district, optional area, short
 *      description, optional photo / video, KVKK consent.
 * Required: only name, phone, city / district and KVKK consent.
 * Every door gets the same form; only the upload policy differs.
 */

/** v2 = ADR-0018 shape; v3 = brief §6.6 stages (ADR-0023). Older drafts are discarded on load. */
const VERSION = 3;

const spaceTypeLabels: Record<SpaceType, LocalizedString> = {
  residential: t('Konut (daire, müstakil ev, villa)', 'Home (flat, house, villa)'),
  office: t('Ofis veya toplantı alanı', 'Office or meeting space'),
  hospitality: t('Restoran, kafe, bar veya otel', 'Restaurant, café, bar or hotel'),
  leisure: t('Spor salonu, stüdyo, ev sineması veya salon', 'Gym, studio, home cinema or hall'),
  industrial: t('Fabrika veya üretim tesisi', 'Factory or production facility'),
  'plant-room': t('Teknik hacim (hidrofor, pompa, jeneratör, makine dairesi)', 'Plant room (booster pump, pump, generator, machinery)'),
  other: t('Diğer', 'Other'),
};

/** Stage-1 source labels: the shared noise-type keys, worded as a source. */
const sourceLabels: Record<NoiseType, LocalizedString> = {
  airborne: t('Havadan gelen ses (konuşma, TV, müzik)', 'Airborne sound (speech, TV, music)'),
  impact: t('Darbe ve ayak sesi (üst kat, zemin)', 'Impact and footsteps (upstairs, floor)'),
  machine: t('Makine, pompa veya tesisat (titreşim, uğultu)', 'Machines, pumps or building services (vibration, hum)'),
  unsure: UNSURE.label,
};

/** Brief §6.6 stage-2 list, in order; `in` = the sources each symptom fits. */
const symptomOptions: { value: Symptom; label: LocalizedString; in?: NoiseType[] }[] = [
  { value: 'machine-vibration', label: t('Hidrofor, pompa veya makine titreşimi', 'Booster pump, pump or machine vibration'), in: ['machine', 'impact', 'unsure'] },
  { value: 'neighbour-speech', label: t('Komşu konuşma ve televizyon sesi', 'Neighbours’ voices and TV'), in: ['airborne', 'unsure'] },
  { value: 'impact-above', label: t('Üst kattan gelen darbe sesi', 'Impact noise from upstairs'), in: ['impact', 'unsure'] },
  { value: 'pipe-noise', label: t('Boru ve tesisat kaynaklı ses', 'Noise from pipes and building services'), in: ['machine', 'impact', 'unsure'] },
  { value: 'echo-bass', label: t('Yankı, çınlama veya bas müzik', 'Echo, ringing or bass music'), in: ['airborne', 'unsure'] },
  { value: 'other', label: t('Diğer', 'Other') },
  { value: 'unsure', label: UNSURE.label },
];

function projectStep() {
  return {
    id: 'project',
    title: t('Projeniz ve sorunun kaynağı', 'Your project and the source of the problem'),
    description: t(
      'Seçtiğiniz hizmet alanına göre sorular hazır gelir. Hepsi isteğe bağlı; emin olmadığınızı boş bırakabilirsiniz.',
      'The questions follow the service area you chose. All optional; leave out what you are not sure about.',
    ),
    fields: [
      {
        id: F.spaceType,
        type: 'choice',
        label: t('Mekân veya tesis türü', 'Space or facility type'),
        options: SPACE_TYPES.map((id) => ({ value: id, label: spaceTypeLabels[id] })),
      },
      {
        id: F.noiseType,
        type: 'choice',
        label: t('Sorunun kaynağı', 'Source of the problem'),
        help: t('Ses ya da titreşim size nasıl ulaşıyor?', 'How does the noise or vibration reach you?'),
        guide: noiseTypeGuide,
        options: NOISE_TYPES.map((id) => ({ value: id, label: sourceLabels[id] })),
      },
    ] satisfies FieldDefinitionInput[],
  };
}

function symptomStep() {
  return {
    id: 'symptom',
    title: t('Ne yaşıyorsunuz?', 'What are you experiencing?'),
    description: t(
      'Seçenekler bir önceki adımdaki kaynağa göre gelir. Birden fazla seçebilirsiniz; emin değilseniz “Emin değilim”i seçin.',
      'The options follow the source you chose. You can pick more than one; if in doubt, choose “I’m not sure”.',
    ),
    fields: [
      {
        id: F.symptom,
        type: 'choice',
        multiple: true,
        label: t('Belirti', 'Symptom'),
        options: symptomOptions.map(({ value, label, in: sources }) => ({
          value,
          label,
          ...(sources ? { when: { field: F.noiseType, in: sources } } : {}),
        })),
      },
    ] satisfies FieldDefinitionInput[],
  };
}

function contactStep(policyId: string) {
  return {
    id: 'contact',
    title: t('Size nasıl dönelim?', 'How should we get back to you?'),
    description: t('Yalnızca ad soyad, telefon ve il/ilçe zorunlu.', 'Only name, phone and city / district are required.'),
    fields: [
      { id: F.fullName, type: 'text', label: t('Ad soyad', 'Full name'), maxLength: 120, required: true, pii: true },
      { id: F.phone, type: 'tel', label: t('Telefon', 'Phone'), placeholder: t('05xx xxx xx xx', '+90 5xx xxx xx xx'), required: true, pii: true },
      { id: F.email, type: 'email', label: t('E-posta', 'E-mail'), pii: true },
      { id: F.city, type: 'text', label: t('İl / ilçe', 'City / district'), placeholder: t('ör. Bursa / Karacabey', 'e.g. Bursa / Karacabey'), maxLength: 80, required: true },
      { id: F.area, type: 'number', label: t('Yaklaşık alan', 'Approximate area'), unit: 'm²', min: 1, max: 2_000_000 },
      {
        id: F.description,
        type: 'textarea',
        label: t('Kısa problem açıklaması', 'Short description of the problem'),
        placeholder: t('ör. Bodrumdaki hidrofor çalıştığında 3. katta uğultu duyuluyor.', 'e.g. A hum is heard on the 3rd floor when the basement booster pump runs.'),
        maxLength: 1500,
        // Free text can contain names or addresses.
        pii: true,
      },
      {
        id: F.attachments,
        type: 'files',
        label: t('Fotoğraf veya video ekleyin', 'Add photos or videos'),
        help: t(
          'Kaynağı (ekipman, duvar, döşeme) gösteren birkaç görsel yeterli. Kayıtlar ölçüm yerine geçmez.',
          'A few pictures of the source (equipment, wall, floor) are enough. Recordings do not replace a measurement.',
        ),
        policyId,
        // Photos/videos may contain faces, addresses and GPS metadata.
        pii: true,
      },
      {
        id: F.kvkkConsent,
        type: 'consent',
        // An acknowledgement, not a bundled "açık rıza": answering a request the visitor
        // started has its own legal basis (KVKK art. 5/2-c); see ADR-0023.
        label: t(
          'KVKK Aydınlatma Metni’ni okudum ve anladım; bilgilerimin ön değerlendirme talebimin yanıtlanması için işleneceğini biliyorum.',
          'I have read and understood the privacy notice (KVKK) and know that my details will be processed to answer my preliminary assessment request.',
        ),
        documentHref: '/kvkk',
        required: true,
      },
    ] satisfies FieldDefinitionInput[],
  };
}

interface PreAnalysisOptions {
  readonly id: string;
  readonly door: DoorId;
  /** Upload policy in `@zarf/storage` (file kinds per door). */
  readonly policyId: string;
}

export function preAnalysisForm({ id, door, policyId }: PreAnalysisOptions) {
  return {
    id,
    door,
    version: VERSION,
    steps: [projectStep(), symptomStep(), contactStep(policyId)],
  } satisfies FormDefinitionInput;
}

// Form ids are unchanged (ADR-0021); only the version moves.
export const mechanicalForm = preAnalysisForm({ id: 'mechanical-v1', door: 'mechanical', policyId: 'mechanical' });
export const buildingForm = preAnalysisForm({ id: 'building-v1', door: 'building', policyId: 'building' });
export const commercialForm = preAnalysisForm({ id: 'commercial-v1', door: 'commercial', policyId: 'commercial' });

/** Every door's form, in door order (seed, static repository). */
export const preAnalysisForms = [mechanicalForm, buildingForm, commercialForm];

/**
 * What a door scenario (`?senaryo=`, the door page's problem cards) pre-fills in stages
 * 1–2. Only what the scenario says for certain; the rest stays for the visitor.
 */
export const scenarioAnswers: Readonly<Record<string, ScenarioAnswers>> = {
  // mechanical
  'booster-pump': { spaceType: 'plant-room', noiseType: 'machine', symptom: ['machine-vibration'] },
  generator: { spaceType: 'plant-room', noiseType: 'machine', symptom: ['machine-vibration'] },
  chiller: { noiseType: 'machine', symptom: ['machine-vibration'] },
  'production-machine': { spaceType: 'industrial', noiseType: 'machine', symptom: ['machine-vibration'] },
  'pipe-noise': { noiseType: 'machine', symptom: ['pipe-noise'] },
  ventilation: { noiseType: 'machine' },
  // building
  footsteps: { spaceType: 'residential', noiseType: 'impact', symptom: ['impact-above'] },
  'neighbour-wall': { spaceType: 'residential', noiseType: 'airborne', symptom: ['neighbour-speech'] },
  'under-floor': { spaceType: 'residential', noiseType: 'impact' },
  'lift-plumbing': { spaceType: 'residential', noiseType: 'machine', symptom: ['pipe-noise'] },
  // commercial
  'restaurant-bar': { spaceType: 'hospitality', noiseType: 'airborne', symptom: ['echo-bass'] },
  'office-meeting': { spaceType: 'office', noiseType: 'airborne', symptom: ['neighbour-speech'] },
  gym: { spaceType: 'leisure', noiseType: 'impact' },
  'recording-studio': { spaceType: 'leisure', noiseType: 'airborne' },
  'home-cinema': { spaceType: 'leisure', noiseType: 'airborne', symptom: ['echo-bass'] },
  hall: { spaceType: 'leisure', noiseType: 'airborne', symptom: ['echo-bass'] },
};

/**
 * Result screen "ön bilgilendirme" (brief §6.6): one short, non-binding note per source.
 * Brand rules §3: no absolute claims, no performance figures.
 */
export const preAssessmentNotes: Readonly<Record<NoiseType, LocalizedString>> = {
  airborne: t(
    'Havadan gelen seste duvar, döşeme ve tavanın yanında ses köprüleri ve dolaylı iletim yolları da değerlendirilir; tek bir yüzeye yapılan uygulama her durumda yeterli olmayabilir.',
    'With airborne sound, sound bridges and flanking paths are assessed together with the wall, floor and ceiling; treating a single surface is not always enough.',
  ),
  impact: t(
    'Darbe sesinde iletim çoğunlukla döşeme ve yapı üzerinden olur; yüzer döşeme gibi sistemlerin uygunluğu yapının ve projenin koşullarına göre değerlendirilir.',
    'Impact noise usually travels through the floor and the structure; whether systems such as floating floors fit depends on the building and the project.',
  ),
  machine: t(
    'Makine ve tesisat kaynaklı titreşimde kaynak ekipman ile iletim yolu (kaide, bağlantılar, askılar) birlikte incelenir; çözüm, ekipmanın çalışma koşullarına göre tasarlanır.',
    'With machine and services vibration, the equipment and its transmission path (base, connections, hangers) are examined together; the solution is designed for the operating conditions.',
  ),
  unsure: t(
    'Kaynak net değilse ilk adım yerinde inceleme ve gerektiğinde ölçümdür; doğru sistem, sesin hangi yoldan geldiği anlaşıldıktan sonra seçilir.',
    'If the source is unclear, the first step is a site visit and, where needed, a measurement; the right system is chosen once the path of the sound is understood.',
  ),
};
