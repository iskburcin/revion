import type { DoorSelection } from './door-query';
import { knownBuildingType } from './taxonomy';

/**
 * Shared 3-step pre-analysis form (brief v3 §8, ADR-0018). The field ids below are the
 * contract between the form content (`@revion/content` forms), the pre-fill from the
 * URL and the CMS lead columns.
 */
export const PRE_ANALYSIS_FIELDS = {
  scenario: 'scenario',
  noiseType: 'noiseType',
  buildingType: 'buildingType',
  channel: 'channel',
  email: 'email',
  urgency: 'urgency',
} as const;

/** Preferred contact channel (client default S27). E-mail shows the e-mail field (S26). */
export const CONTACT_CHANNELS = ['phone', 'whatsapp', 'email'] as const;
export type ContactChannel = (typeof CONTACT_CHANNELS)[number];

/** Urgency (client default S28). Optional. */
export const URGENCY_LEVELS = ['this-week', 'this-month', 'no-rush'] as const;
export type UrgencyLevel = (typeof URGENCY_LEVELS)[number];

/**
 * Step-1 answers pre-filled from a validated door selection (`parseDoorQuery`).
 * "Bilmiyorum" (`yapi=unknown`) is not an answer, so it is left empty.
 */
export function preAnalysisPrefill(selection: DoorSelection): Record<string, string> {
  const answers: Record<string, string> = {};
  if (selection.scenario) answers[PRE_ANALYSIS_FIELDS.scenario] = selection.scenario;
  if (selection.noise) answers[PRE_ANALYSIS_FIELDS.noiseType] = selection.noise;
  const building = knownBuildingType(selection.building);
  if (building) answers[PRE_ANALYSIS_FIELDS.buildingType] = building;
  return answers;
}
