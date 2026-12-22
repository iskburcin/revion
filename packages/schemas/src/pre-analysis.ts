import type { DoorSelection } from './door-query';
import type { NoiseType } from './taxonomy';

/**
 * Shared 3-stage pre-assessment form ("Ön değerlendirme", brief §6.6, brand doc §5.7;
 * ADR-0018, reshaped in ADR-0023). The field ids below are the contract between the
 * form content (`@zarf/content` forms), the pre-fill from the URL, the result screen /
 * WhatsApp summary and the CMS lead columns.
 *
 *   1. Proje: project type (= the door), space type, noise / vibration source.
 *   2. Belirti: symptom options that depend on the source, with "Emin değilim".
 *   3. İletişim: name, phone, optional e-mail, city / district, optional area,
 *      description, optional photo / video, KVKK consent.
 */
export const PRE_ANALYSIS_FIELDS = {
  spaceType: 'spaceType',
  noiseType: 'noiseType',
  symptom: 'symptom',
  fullName: 'fullName',
  phone: 'phone',
  email: 'email',
  city: 'city',
  area: 'area',
  description: 'description',
  attachments: 'attachments',
  kvkkConsent: 'kvkkConsent',
} as const;

/** Mekân veya tesis türü (stage 1). Shared by the three doors. */
export const SPACE_TYPES = ['residential', 'office', 'hospitality', 'leisure', 'industrial', 'plant-room', 'other'] as const;
export type SpaceType = (typeof SPACE_TYPES)[number];

/** Problem / symptom (stage 2, brief §6.6 list 1:1, plus "Emin değilim"). */
export const SYMPTOMS = [
  'machine-vibration',
  'neighbour-speech',
  'impact-above',
  'pipe-noise',
  'echo-bass',
  'other',
  'unsure',
] as const;
export type Symptom = (typeof SYMPTOMS)[number];

/**
 * Answers a door scenario (`?senaryo=`) stands for, e.g. `booster-pump` → plant room,
 * machine source, machine vibration. Content data (`@zarf/content` forms).
 */
export interface ScenarioAnswers {
  readonly spaceType?: SpaceType;
  readonly noiseType?: NoiseType;
  readonly symptom?: readonly Symptom[];
}

/**
 * Answers pre-filled from a validated door selection (`parseDoorQuery`): the scenario's
 * answers first, then `?ses=` (the visitor's own answer in the lobby wins). `?yapi=` is
 * no longer asked by the form (ADR-0023) and is ignored here. Options that do not fit
 * the chosen source are pruned by the form.
 */
export function preAnalysisPrefill(
  selection: DoorSelection,
  scenarios: Readonly<Record<string, ScenarioAnswers>> = {},
): Record<string, unknown> {
  const answers: Record<string, unknown> = {};
  const fromScenario = selection.scenario ? scenarios[selection.scenario] : undefined;
  if (fromScenario?.spaceType) answers[PRE_ANALYSIS_FIELDS.spaceType] = fromScenario.spaceType;
  if (fromScenario?.noiseType) answers[PRE_ANALYSIS_FIELDS.noiseType] = fromScenario.noiseType;
  if (fromScenario?.symptom?.length) answers[PRE_ANALYSIS_FIELDS.symptom] = [...fromScenario.symptom];
  if (selection.noise) answers[PRE_ANALYSIS_FIELDS.noiseType] = selection.noise;
  return answers;
}
