import { serviceArea } from '@zarf/content';
import { localize, LOCALES, serviceAreaSchema } from '@zarf/schemas';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/lib/content/static-repository';
import { ROUTES } from '@/lib/site-links';

describe('service area (ADR-0027)', () => {
  it('has the three levels and the eleven Marmara provinces, Bursa first', () => {
    const area = getContent().getServiceArea();
    expect(area.levels.map((l) => l.id)).toEqual(['base', 'region', 'national']);
    expect(area.provinces).toHaveLength(11);
    expect(area.provinces[0]).toBe('Bursa');
    expect(ROUTES.serviceAreas).toBe('/hizmet-bolgesi');
  });

  it('rejects a level list that is not base, region, national', () => {
    expect(serviceAreaSchema.safeParse({ ...serviceArea, levels: serviceArea.levels.slice(1) }).success).toBe(false);
  });

  it('states no price, visiting day or response time', () => {
    const text = LOCALES.flatMap((locale) =>
      [...serviceArea.levels.flatMap((l) => [l.scope, l.body]), ...serviceArea.remote, ...serviceArea.onSite].map((v) => localize(v, locale)),
    ).join(' ');
    expect(text).not.toMatch(/ücretsiz|free|₺|\bTL\b|aynı gün|same day|24 saat|\d+ (gün|saat|days|hours)/i);
  });
});
