import { buildingTypeLabels, buildingTypeUnknownHint, noiseTypeLabels } from '@zarf/content';
import { BUILDING_TYPES, NOISE_TYPES, localize } from '@zarf/schemas';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import messages from '../messages/tr.json';
import { FaqList } from '@/components/faq/faq-list';
import { finderResult, SolutionFinder, type FinderLabels } from '@/components/lobby/solution-finder';
import { resolveSoundPaths, SOUND_PATHS } from '@/components/lobby/sound-paths';
import { getContent } from '@/lib/content/static-repository';
import { faqJsonLd } from '@/lib/seo';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const wrap = (ui: ReactNode) =>
  render(
    <NextIntlClientProvider locale="tr" messages={messages}>
      {ui}
    </NextIntlClientProvider>,
  );

const content = getContent();
const doors = content.listDoors().map((d) => ({ id: d.id, slug: d.slug, label: d.label.tr }));
const labels: FinderLabels = {
  noise: Object.fromEntries(NOISE_TYPES.map((k) => [k, localize(noiseTypeLabels[k], 'tr')])) as FinderLabels['noise'],
  building: Object.fromEntries(BUILDING_TYPES.map((k) => [k, localize(buildingTypeLabels[k], 'tr')])) as FinderLabels['building'],
  buildingUnknownHint: buildingTypeUnknownHint.tr,
};

describe('finderResult (brief §4.5)', () => {
  it('picks the door from "where" and infers only certain scenarios', () => {
    expect(finderResult({ where: 'building', noise: 'impact', building: 'concrete' })).toEqual({
      door: 'building',
      scenario: 'footsteps',
      showNoiseHelp: false,
      showBuildingHelp: false,
    });
    expect(finderResult({ where: 'mechanical', noise: 'machine', building: null }).scenario).toBeNull();
    expect(finderResult({ where: null, noise: null, building: null }).door).toBeNull();
  });

  it('shows help for "Emin değilim" and "Bilmiyorum"', () => {
    const r = finderResult({ where: null, noise: 'unsure', building: 'unknown' });
    expect(r.showNoiseHelp).toBe(true);
    expect(r.showBuildingHelp).toBe(true);
  });
});

describe('<SolutionFinder>', () => {
  it('asks three questions with the shared vocabulary', () => {
    wrap(<SolutionFinder doors={doors} labels={labels} />);
    expect(screen.getAllByRole('group')).toHaveLength(3);
    for (const id of BUILDING_TYPES) expect(screen.getByRole('button', { name: labels.building[id] })).toBeInTheDocument();
    expect(screen.getByText('Önce sorunun nerede olduğunu seçin.')).toBeInTheDocument();
  });

  it('carries the answers to the door as query params', async () => {
    wrap(<SolutionFinder doors={doors} labels={labels} />);
    await userEvent.click(screen.getByRole('button', { name: 'Evimde ya da binamda' }));
    await userEvent.click(screen.getByRole('button', { name: /ayak sesi/i }));
    await userEvent.click(screen.getByRole('button', { name: /hafif çelik/i }));
    expect(screen.getByRole('button', { name: 'Evimde ya da binamda' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link', { name: /^girin/i })).toHaveAttribute('href', '/yapi-akustigi/?senaryo=footsteps&ses=impact&yapi=light-steel');
    expect(screen.getByRole('link', { name: /yapınız için özet/i })).toHaveAttribute('href', '/yapi-tipleri/#light-steel');
  });

  it('drops "not sure" answers and links the knowledge centre help', async () => {
    wrap(<SolutionFinder doors={doors} labels={labels} />);
    await userEvent.click(screen.getByRole('button', { name: 'Makine dairesi / tesis' }));
    await userEvent.click(screen.getByRole('button', { name: 'Emin değilim' }));
    await userEvent.click(screen.getByRole('button', { name: 'Bilmiyorum' }));
    expect(screen.getByRole('link', { name: /^girin/i })).toHaveAttribute('href', '/mekanik-endustriyel/');
    expect(screen.getByRole('link', { name: /darbe sesi farkını/i })).toHaveAttribute('href', '/bilgi-merkezi/#havadan-ses-darbe-sesi-farki');
    expect(screen.getByText(/yapım yılını/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /hangi bilgileri/i })).toHaveAttribute('href', '/bilgi-merkezi/#hangi-bilgileri-gondermeliyim');
  });
});

describe('signature image (brief §4.3a)', () => {
  it('has three sound paths that resolve to real door scenarios', () => {
    expect(SOUND_PATHS.map((p) => p.id)).toEqual(['airborne', 'impact', 'vibration']);
    const resolved = resolveSoundPaths(content.listDoors(), 'tr');
    expect(resolved).toHaveLength(3);
    for (const path of resolved) expect(path.scenarioLabel, path.id).not.toBeNull();
    expect(resolved.map((p) => p.href)).toEqual([
      '/yapi-akustigi/?senaryo=neighbour-wall&ses=airborne',
      '/yapi-akustigi/?senaryo=footsteps&ses=impact',
      '/mekanik-endustriyel/?senaryo=booster-pump&ses=machine',
    ]);
  });
});

describe('lobby copy (brief §1, §4)', () => {
  it('uses the brief hero and team language, no "mühendis" forms (ZARF brand §3)', () => {
    expect(messages.lobby.hero.title).toBe('Duyduğunuz sesin yolunu bulur, ölçer ve keseriz.');
    expect(messages.lobby.team.body).toBe(
      'Keşif, ölçüm ve uygulamayı kendimiz yürütüyoruz. Gerektiğinde konusunda uzman çözüm ortaklarıyla çalışıyoruz.',
    );
    const all = JSON.stringify(messages.lobby).toLocaleLowerCase('tr');
    for (const banned of ['mühendis', 'garantili', 'sıfır ses', '%100']) expect(all).not.toContain(banned);
  });

  it('has a problem sentence for every door', () => {
    for (const door of content.listDoors()) expect(messages.lobby.doors[door.id], door.id).toBeTruthy();
  });
});

describe('FAQ', () => {
  it('the lobby shows 5–6 knowledge-centre questions and every door has questions', () => {
    const faqs = content.getSiteConfig().faqs;
    expect(faqs.length).toBeGreaterThanOrEqual(5);
    expect(faqs.length).toBeLessThanOrEqual(6);
    for (const door of content.listDoors()) expect(door.faqs.length, door.id).toBeGreaterThan(0);
  });

  it('renders an accessible accordion and FAQPage data', () => {
    const items = content.getSiteConfig().faqs;
    const { container } = render(<FaqList items={items} locale="tr" title="SSS" id="t" />);
    expect(screen.getByRole('heading', { name: 'SSS' })).toBeInTheDocument();
    expect(container.querySelectorAll('details')).toHaveLength(items.length);
    const ld = faqJsonLd(items, 'en');
    expect(ld['@type']).toBe('FAQPage');
    expect(ld.mainEntity[0]).toMatchObject({ '@type': 'Question', acceptedAnswer: { '@type': 'Answer' } });
  });

  it('renders nothing without items', () => {
    const { container } = render(<FaqList items={[]} locale="tr" title="SSS" id="t" />);
    expect(container).toBeEmptyDOMElement();
  });
});
