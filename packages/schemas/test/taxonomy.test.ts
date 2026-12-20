import { describe, expect, it } from 'vitest';
import {
  BUILDING_TYPES,
  DOOR_IDS,
  KNOWN_BUILDING_TYPES,
  LEGACY_DOOR_IDS,
  LEGACY_DOOR_MAP,
  resolveDoorId,
  buildingTypeSchema,
  doorIdSchema,
  knownBuildingType,
  noiseTypeSchema,
} from '../src';

describe('brief v3 shared vocabulary', () => {
  it('has the three service doors, mechanical first (ADR-0021)', () => {
    expect(DOOR_IDS).toEqual(['mechanical', 'building', 'commercial']);
    expect(doorIdSchema.safeParse('commercial').success).toBe(true);
    for (const old of LEGACY_DOOR_IDS) expect(doorIdSchema.safeParse(old).success).toBe(false);
  });

  it('maps every retired door id onto a current door', () => {
    expect(LEGACY_DOOR_MAP).toEqual({ homeowners: 'building', projects: 'building', engineering: 'commercial' });
    expect(resolveDoorId('engineering')).toBe('commercial');
    expect(resolveDoorId('mechanical')).toBe('mechanical');
    expect(resolveDoorId('toString')).toBeNull();
    expect(resolveDoorId(42)).toBeNull();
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
