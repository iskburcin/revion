import { buildingTypeLabels, buildingTypePages, buildingTypeSlugs } from '@zarf/content';
import { KNOWN_BUILDING_TYPES, LOCALES } from '@zarf/schemas';
import { render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import en from '../messages/en.json';
import tr from '../messages/tr.json';
import { BuildingTypeMatrixView } from '@/components/building-types/building-type-matrix';
import {
  BUILDING_TYPES_PATH,
  buildingTypePath,
  buildingTypeStaticParams,
  preAnalysisHref,
  toMatrixRows,
} from '@/lib/building-types';
import { defaultSources, getContent, StaticContentRepository } from '@/lib/content/static-repository';
import sitemap from '@/app/sitemap';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const content = getContent();
const pages = content.listBuildingTypes();

describe('building-type content (brief §6)', () => {
  it('has exactly one page per known building type, in order', () => {
    expect(pages.map((p) => p.id)).toEqual([...KNOWN_BUILDING_TYPES]);
    for (const id of KNOWN_BUILDING_TYPES) expect(content.getBuildingType(id).slug).toBe(buildingTypeSlugs[id]);
  });

  it('uses unique Turkish kebab-case slugs that do not clash with door slugs', () => {
    const slugs = pages.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z]+(?:-[a-z]+)*$/);
    const doorSlugs = content.listDoors().map((d) => d.slug);
    expect(slugs.some((s) => doorSlugs.includes(s))).toBe(false);
  });

  it('adds no numbers, dB values, guarantees or experience claims (brief §1, §12, S43)', () => {
    // Only the visible text (tr/en strings), not ids, order or icon names.
    const texts: string[] = [];
    JSON.stringify(buildingTypePages, (key, value: unknown) => {
      if ((key === 'tr' || key === 'en') && typeof value === 'string') texts.push(value);
      return value;
    });
    const copy = texts.join('\n');
    expect(copy).not.toMatch(/\d/);
    expect(copy).not.toMatch(/\bdB\b|desibel|decibel/i);
    expect(copy).not.toMatch(/garanti|guarantee|%|sıfır ses|deneyim|experience|yıllık/i);
    // ZARF brand rule: no "mühendis" forms; the structural check names a specialist instead.
    expect(copy).not.toMatch(/mühendis/i);
    expect(content.getBuildingType('light-steel').watchOuts[0]?.tr).toContain('statik hesap yetkinliği olan bir uzmanla');
  });

  it('has an H1 and SEO text in both locales for every page', () => {
    for (const page of pages) {
      for (const locale of LOCALES) {
        expect(page.title[locale].length).toBeGreaterThan(10);
        expect(page.seo.description[locale].length).toBeGreaterThan(50);
      }
    }
    expect(content.getBuildingType('light-steel').title.tr).toBe('Hafif çelik yapılarda ses yalıtımı');
  });

  it('keeps the shared building-type messages identical in shape in tr and en', () => {
    const keys = (o: object, prefix = ''): string[] =>
      Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v as object, `${prefix}${k}.`) : [`${prefix}${k}`]));
    expect(keys(en.buildingTypes).sort()).toEqual(keys(tr.buildingTypes).sort());
    // Brief §7: measurement where needed, and never presented as our own accreditation.
    expect(tr.buildingTypes.measurementBody).toContain('Her projede ölçüm gerekmez.');
    expect(tr.buildingTypes.measurementBody).toContain('akredite bağımsız bir kuruluş');
    expect(tr.buildingTypes.approach).toBe('Bu tür yapılarda proje bazlı hesapla ilerliyoruz.');
  });
});

describe('StaticContentRepository building-type integrity', () => {
  it('fails when a building type has no page', () => {
    expect(
      () => new StaticContentRepository({ ...defaultSources, buildingTypes: defaultSources.buildingTypes.slice(1) }),
    ).toThrow(/"concrete" has 0 pages/);
  });

  it('fails on duplicate slugs and unknown related doors', () => {
    const [first, second, ...rest] = buildingTypePages;
    if (!first || !second) throw new Error('fixture');
    expect(
      () => new StaticContentRepository({ ...defaultSources, buildingTypes: [first, { ...second, slug: first.slug }, ...rest] }),
    ).toThrow(/duplicate building type slug/);
    expect(
      () => new StaticContentRepository({ ...defaultSources, buildingTypes: [{ ...first, relatedDoors: ['nope'] }, second, ...rest] }),
    ).toThrow();
  });

  it('finds pages by slug and id', () => {
    expect(content.getBuildingTypeBySlug('hafif-celik')?.id).toBe('light-steel');
    expect(content.getBuildingTypeBySlug('nope')).toBeUndefined();
    expect(() => content.getBuildingType('unknown' as never)).toThrow(/unknown building type/);
  });
});

describe('building-type routes', () => {
  it('builds a static page for every type in every locale', () => {
    const params = buildingTypeStaticParams(content);
    expect(params).toHaveLength(KNOWN_BUILDING_TYPES.length * LOCALES.length);
    expect(params).toContainEqual({ locale: 'en', slug: 'yigma-gazbeton' });
  });

  it('builds paths and the pre-analysis link', () => {
    expect(buildingTypePath({ slug: 'betonarme' })).toBe('/yapi-tipleri/betonarme');
    expect(preAnalysisHref('steel-frame')).toEqual({ pathname: '/on-analiz', query: { yapi: 'steel-frame' } });
    // "Bilmiyorum" is not passed on (the form treats it as empty).
    expect(preAnalysisHref('unknown')).toEqual({ pathname: '/on-analiz' });
    expect(preAnalysisHref()).toEqual({ pathname: '/on-analiz' });
  });

  it('lists the index and every type page in the sitemap', () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls.some((u) => u.endsWith(`/tr${BUILDING_TYPES_PATH}/`))).toBe(true);
    for (const page of pages) expect(urls.some((u) => u.endsWith(`/tr${buildingTypePath(page)}/`))).toBe(true);
  });
});

describe('<BuildingTypeMatrixView>', () => {
  const labels = { ...tr.buildingTypes.matrix };
  const rows = toMatrixRows(pages, buildingTypeLabels, 'tr');

  it('summarises every type and links to its page', () => {
    expect(rows).toHaveLength(6);
    expect(rows[0]).toMatchObject({ id: 'concrete', label: 'Betonarme', href: '/yapi-tipleri/betonarme' });
    expect(toMatrixRows(pages, buildingTypeLabels, 'en')[0]?.label).toBe('Reinforced concrete');
  });

  it('renders a table and mobile cards with the given heading level', () => {
    render(<BuildingTypeMatrixView rows={rows} labels={labels} headingLevel="h3" id="m" />);
    expect(screen.getByRole('heading', { level: 3, name: labels.title })).toHaveAttribute('id', 'm');
    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('row')).toHaveLength(7);
    expect(within(table).getByRole('columnheader', { name: labels.approach })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
    expect(screen.getAllByRole('link', { name: /Hafif çelik/ })[0]).toHaveAttribute('href', '/yapi-tipleri/hafif-celik');
  });
});
