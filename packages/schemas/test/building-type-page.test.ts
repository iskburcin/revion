import { describe, expect, it } from 'vitest';
import { buildingTypePageSchema, knownBuildingTypeSchema } from '../src';

const l = (s: string) => ({ tr: s, en: s });

const valid = {
  id: 'light-steel',
  slug: 'hafif-celik',
  order: 1,
  icon: 'layers',
  title: l('Hafif çelik yapılarda ses yalıtımı'),
  problem: l('Kütle az.'),
  solutionDirection: [l('Profillerin ayrıştırılması')],
  summary: { problem: l('Az kütle'), approach: l('Ayrıştırma') },
  relatedDoors: ['homeowners'],
  seo: { title: l('Başlık'), description: l('Açıklama') },
};

describe('buildingTypePageSchema', () => {
  it('accepts a minimal page and defaults watch-outs to empty', () => {
    const page = buildingTypePageSchema.parse(valid);
    expect(page.watchOuts).toEqual([]);
  });

  it('rejects "unknown": it has a hint, not a page', () => {
    expect(knownBuildingTypeSchema.safeParse('unknown').success).toBe(false);
    expect(buildingTypePageSchema.safeParse({ ...valid, id: 'unknown' }).success).toBe(false);
  });

  it('requires a kebab-case slug, a solution direction and a related door', () => {
    expect(buildingTypePageSchema.safeParse({ ...valid, slug: 'Hafif Çelik' }).success).toBe(false);
    expect(buildingTypePageSchema.safeParse({ ...valid, solutionDirection: [] }).success).toBe(false);
    expect(buildingTypePageSchema.safeParse({ ...valid, relatedDoors: [] }).success).toBe(false);
    expect(buildingTypePageSchema.safeParse({ ...valid, relatedDoors: ['nope'] }).success).toBe(false);
  });

  it('requires both locales', () => {
    expect(buildingTypePageSchema.safeParse({ ...valid, title: { tr: 'x' } }).success).toBe(false);
  });
});
