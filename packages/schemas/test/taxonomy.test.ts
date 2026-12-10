import { describe, expect, it } from 'vitest';
import {
  BUILDING_TYPES,
  DOOR_IDS,
  KNOWN_BUILDING_TYPES,
  buildingTypeSchema,
  doorIdSchema,
  knownBuildingType,
  noiseTypeSchema,
} from '../src';

describe('brief v3 shared vocabulary', () => {
  it('has the five lobby doors in lobby order', () => {
    expect(DOOR_IDS).toEqual(['homeowners', 'mechanical', 'projects', 'engineering', 'commercial']);
    expect(doorIdSchema.safeParse('commercial').success).toBe(true);
  });

  it('has six building types plus "unknown"', () => {
    expect(BUILDING_TYPES).toHaveLength(7);
    expect(KNOWN_BUILDING_TYPES).toHaveLength(6);
    expect(KNOWN_BUILDING_TYPES).not.toContain('unknown');
    expect(buildingTypeSchema.safeParse('wood').success).toBe(false);
  });

  it('treats "unknown" as no value', () => {
    expect(knownBuildingType('unknown')).toBeNull();
    expect(knownBuildingType(undefined)).toBeNull();
    expect(knownBuildingType('light-steel')).toBe('light-steel');
  });

  it('validates noise types', () => {
    expect(noiseTypeSchema.safeParse('impact').success).toBe(true);
    expect(noiseTypeSchema.safeParse('loud').success).toBe(false);
  });
});
