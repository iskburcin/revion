import { z } from 'zod';

/**
 * Shared vocabulary for brief v3 axis 2 (building type) and the noise type question.
 * Lobby finder, door pages, building-type pages, the pre-analysis form and the CMS all
 * use these keys (ADR-0013). Labels live in `@revion/content` (content is data).
 */

/** Structural systems (brief §2, §6). `unknown` = "Bilmiyorum": the form treats it as empty. */
export const BUILDING_TYPES = [
  'concrete',
  'light-steel',
  'steel-frame',
  'timber-clt',
  'masonry-aac',
  'prefab-panel',
  'unknown',
] as const;
export type BuildingType = (typeof BUILDING_TYPES)[number];
export const buildingTypeSchema = z.enum(BUILDING_TYPES);

/** The six known systems, i.e. everything except `unknown` (one page each). */
export const KNOWN_BUILDING_TYPES = BUILDING_TYPES.filter(
  (id): id is Exclude<BuildingType, 'unknown'> => id !== 'unknown',
);

/** The six known systems: they get a page and door variant texts; "Bilmiyorum" gets a hint. */
export const knownBuildingTypeSchema = buildingTypeSchema.exclude(['unknown']);
export type KnownBuildingType = z.infer<typeof knownBuildingTypeSchema>;

/** "Ne tür ses?" (brief §4.5): airborne, impact, machine hum/vibration, not sure. */
export const NOISE_TYPES = ['airborne', 'impact', 'machine', 'unsure'] as const;
export type NoiseType = (typeof NOISE_TYPES)[number];
export const noiseTypeSchema = z.enum(NOISE_TYPES);

/** Turns the "don't know" answers into "no value" so downstream logic sees a real gap. */
export function knownBuildingType(value: BuildingType | null | undefined): BuildingType | null {
  return value && value !== 'unknown' ? value : null;
}
