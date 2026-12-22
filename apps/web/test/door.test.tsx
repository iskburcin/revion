import { doorTermSlugs } from '@zarf/content';
import { KNOWN_BUILDING_TYPES } from '@zarf/schemas';
import { render, screen, within } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import messages from '../messages/tr.json';
import en from '../messages/en.json';
import { pickSolutions, ScenarioLink, SolutionRows, StructureNotes } from '@/components/door/door-blocks';
import { DoorFormLink } from '@/components/door/door-interactive';
import { getContent } from '@/lib/content/static-repository';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

// Server components read their strings through next-intl/server: serve the Turkish catalogue.
vi.mock('next-intl/server', async () => {
  const { createTranslator } = await import('next-intl');
  const tr = (await import('../messages/tr.json')).default;
  return { getTranslations: async (namespace: string) => createTranslator({ locale: 'tr', messages: tr, namespace: namespace as never }) };
});

const wrap = (ui: ReactNode) =>
  render(
    <NextIntlClientProvider locale="tr" messages={messages}>
      {ui}
    </NextIntlClientProvider>,
  );

const content = getContent();
const doors = content.listDoors();
const home = content.getDoor('building');
const scenarioIds = home.problems.map((p) => p.id);

afterEach(() => window.history.replaceState(null, '', '/'));

/** Every translated string inside a value (ids and icon names are left out). */
function texts(value: unknown): string[] {
  if (!value || typeof value !== 'object') return [];
  if ('tr' in value && 'en' in value) return [String(value.tr), String(value.en)];
  return Object.values(value).flatMap(texts);
}

describe('door content (brief §5 template)', () => {
  it('gives every door its data within the brief limits', () => {
    for (const door of doors) {
      expect(door.problems.length, door.id).toBeGreaterThanOrEqual(3);
      expect(door.problems.length, door.id).toBeLessThanOrEqual(6);
      expect(door.solutions.length, door.id).toBeGreaterThanOrEqual(4);
      expect(door.solutions.length, door.id).toBeLessThanOrEqual(6);
      expect(door.faqs.length, door.id).toBeGreaterThanOrEqual(3);
      expect(door.faqs.length, door.id).toBeLessThanOrEqual(4);
      expect(door.promise.will.length && door.promise.wont.length).toBeTruthy();
    }
  });

  it('uses the knowledge-centre slugs agreed with that module (its ADR slug table)', () => {
    // Copied from the knowledge-centre ADR (branch claude/bilgi-merkezi). After merge,
    // replace this list with the knowledge data itself.
    const knowledgeSlugs = [
      'ses-yalitimi-ses-emilimi-farki', 'havadan-ses-darbe-sesi-farki', 'ses-tamamen-kesilir-mi', 'kutle-yay-kutle',
      'ses-koprusu', 'dusuk-frekans-bas-sesler', 'yuzer-doseme-nedir', 'yuzer-sap-yuzer-parke-farki', 'kenar-bandi',
      'ayak-sesi-nasil-azaltilir', 'kapi-pencere-havalandirma-zayif-halka', 'yalitim-oda-yuksekligi-alani',
      'yapisal-titresim', 'takoz-nasil-calisir', 'elastomerik-yayli-takoz-farki', 'dogal-frekans',
      'hafif-celik-ses-yalitimi', 'betonarme-ses-duyulur', 'ses-yalitimi-yonetmeligi', 'uygulama-suresi-tasinma',
      'fiyat-nasil-belirlenir',
    ];
    for (const slug of doorTermSlugs) expect(knowledgeSlugs).toContain(slug);
  });

  it('links door FAQs and "?" buttons to known knowledge-centre slugs', () => {
    for (const door of doors) {
      for (const faq of door.faqs) expect(doorTermSlugs, faq.question.tr).toContain(faq.knowledgeSlug);
      const refs = [...door.cause.terms, ...door.solutions.flatMap((s) => s.terms)];
      for (const ref of refs) expect(doorTermSlugs).toContain(ref.slug);
    }
  });

  it('adds no figures or forbidden claims to door copy (brief §1, §12)', () => {
    for (const door of doors) {
      const copy = texts([door.hero, door.problems, door.cause, door.approach, door.variants, door.solutions, door.note, door.process, door.promise.will]).join('\n');
      // Figures (dB, mm, %, durations) need a source: none in door copy.
      expect(copy, door.id).not.toMatch(/\d/);
      expect(copy, door.id).not.toMatch(/garanti|%100|sıfır ses|mühendislerimiz|mühendis onaylı|m² birim|deneyimli|uzmanıyız/i);
    }
  });

  it('no longer claims measurement reports (regression, S17)', () => {
    const studio = JSON.stringify(content.getDoor('commercial').faqs);
    expect(studio).not.toMatch(/raporla/i);
  });

  it('only drafts variants for known building types', () => {
    for (const door of doors) {
      for (const key of Object.keys(door.variants)) expect(KNOWN_BUILDING_TYPES).toContain(key);
    }
  });

  it('has the same message keys in both locales, nested ones included', () => {
    const keys = (value: unknown, path = ''): string[] =>
      value && typeof value === 'object' ? Object.entries(value).flatMap(([k, v]) => keys(v, `${path}.${k}`)) : [path];
    expect(keys(en).sort()).toEqual(keys(messages).sort());
  });
});

describe('door → form links', () => {
  it('carries a valid selection from the page URL and drops invalid values', () => {
    window.history.replaceState(null, '', '/?senaryo=neighbour-wall&yapi=castle&ses=%3Cscript%3E');
    wrap(
      <DoorFormLink slug={home.slug} scenarioIds={scenarioIds}>
        form
      </DoorFormLink>,
    );
    expect(screen.getByRole('link', { name: 'form' })).toHaveAttribute('href', '/yapi-akustigi/kesif?senaryo=neighbour-wall');
  });

  it('links to the plain form without a selection', () => {
    wrap(
      <DoorFormLink slug={home.slug} scenarioIds={scenarioIds}>
        form
      </DoorFormLink>,
    );
    expect(screen.getByRole('link', { name: 'form' })).toHaveAttribute('href', '/yapi-akustigi/kesif');
  });

  it('pre-fills the scenario and the noise type, and names the scenario for screen readers', async () => {
    wrap(await ScenarioLink({ door: home, locale: 'tr', scenario: 'footsteps', noise: 'impact' }));
    const title = home.problems.find((p) => p.id === 'footsteps')!.title.tr;
    expect(screen.getByRole('link', { name: `Bu durumu değerlendirelim: ${title}` })).toHaveAttribute('href', '/yapi-akustigi/kesif?senaryo=footsteps&ses=impact');
  });

  it('does not repeat the scenario name when it is the visible label (regression)', async () => {
    const title = home.problems[0]!.title.tr;
    wrap(await ScenarioLink({ door: home, locale: 'tr', scenario: home.problems[0]!.id, label: title }));
    expect(screen.getByRole('link').textContent).toBe(title);
  });

  it('fails on a renamed solution or scenario id instead of leaving a gap', async () => {
    expect(() => pickSolutions(home, ['renamed'])).toThrow(/renamed/);
    await expect(ScenarioLink({ door: home, locale: 'tr', scenario: 'renamed' })).rejects.toHaveProperty('message', expect.stringContaining('renamed'));
  });
});

describe('door page blocks', () => {
  it('shows solution details in plain sight with their knowledge-centre links', () => {
    const floor = home.solutions.filter((s) => s.terms.length > 0).slice(0, 1);
    wrap(<SolutionRows items={floor} locale="tr" />);
    expect(screen.getByRole('heading', { name: floor[0]!.title.tr })).toBeInTheDocument();
    expect(screen.getAllByRole('link')[0]).toHaveAttribute('href', expect.stringContaining('/bilgi-merkezi/#'));
  });

  it('lists each drafted structure once, linked to its building-type page', async () => {
    const { container } = wrap(await StructureNotes({ door: home, locale: 'tr', showIndex: true }));
    const rows = container.querySelectorAll('details');
    expect(rows).toHaveLength(Object.keys(home.variants).length);
    expect(within(rows[0] as HTMLElement).getByRole('link', { hidden: true })).toHaveAttribute('href', expect.stringMatching(/^\/yapi-tipleri\/[a-z-]+$/));
    expect(screen.getAllByRole('link', { hidden: true }).at(-1)).toHaveAttribute('href', '/yapi-tipleri');
  });
});
