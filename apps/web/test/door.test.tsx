import { doorTermSlugs } from '@revion/content';
import { KNOWN_BUILDING_TYPES } from '@revion/schemas';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import messages from '../messages/tr.json';
import en from '../messages/en.json';
import { BuildingMatrix } from '@/components/door/door-blocks';
import { DIAGRAM_MARKERS, DoorDiagramFigure } from '@/components/door/door-diagram';
import { BuildingSelector, DoorFormLink, ScenarioCards, VariantText } from '@/components/door/door-interactive';
import { getContent } from '@/lib/content/static-repository';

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
const doors = content.listDoors();
const home = content.getDoor('homeowners');
const scenarioIds = home.problems.map((p) => p.id);

afterEach(() => window.history.replaceState(null, '', '/'));

/** Every translated string inside a value (ids and icon names are left out). */
function texts(value: unknown): string[] {
  if (!value || typeof value !== 'object') return [];
  if ('tr' in value && 'en' in value) return [String(value.tr), String(value.en)];
  return Object.values(value).flatMap(texts);
}

describe('door content (brief §5 template)', () => {
  it('gives every door the 7-block data within the brief limits', () => {
    for (const door of doors) {
      expect(door.problems.length, door.id).toBeGreaterThanOrEqual(3);
      expect(door.problems.length, door.id).toBeLessThanOrEqual(5);
      expect(door.solutions.length, door.id).toBeGreaterThanOrEqual(4);
      expect(door.solutions.length, door.id).toBeLessThanOrEqual(6);
      expect(door.faqs.length, door.id).toBeGreaterThanOrEqual(3);
      expect(door.faqs.length, door.id).toBeLessThanOrEqual(4);
      expect(door.promise.will.length && door.promise.wont.length).toBeTruthy();
      // The numbered legend matches the drawing's markers.
      expect(door.cause.parts, door.id).toHaveLength(DIAGRAM_MARKERS[door.cause.diagram].length);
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

  it('keeps packages hidden until the client decides (S23)', () => {
    for (const door of doors) expect(door.showPackages, door.id).toBe(false);
  });

  it('shows the building-type matrix on the İnşaat door only, with all six types', () => {
    expect(doors.filter((d) => d.buildingMatrix).map((d) => d.id)).toEqual(['projects']);
    expect(content.listBuildingMatrix().map((r) => r.id)).toEqual([...KNOWN_BUILDING_TYPES]);
  });

  it('links door FAQs and "?" buttons to known knowledge-centre slugs', () => {
    for (const door of doors) {
      for (const faq of door.faqs) expect(doorTermSlugs, faq.question.tr).toContain(faq.knowledgeSlug);
      const refs = [...door.cause.terms, ...door.cause.parts.flatMap((p) => (p.term ? [p.term] : [])), ...door.solutions.flatMap((s) => s.terms)];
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
    const studio = JSON.stringify(content.getDoor('engineering').faqs);
    expect(studio).not.toMatch(/raporla/i);
  });

  it('only drafts variants for known building types', () => {
    for (const door of doors) {
      for (const key of Object.keys(door.variants)) expect(KNOWN_BUILDING_TYPES).toContain(key);
    }
  });

  it('has the same door message keys in both locales', () => {
    expect(Object.keys(en.door).sort()).toEqual(Object.keys(messages.door).sort());
  });
});

describe('door page islands', () => {
  const scenarios = home.problems.map((p) => ({ id: p.id, icon: p.icon, title: p.title.tr, summary: p.summary.tr }));

  it('writes the chosen scenario to ?senaryo= and carries it to the form link', async () => {
    const user = userEvent.setup();
    wrap(
      <>
        <ScenarioCards scenarios={scenarios} />
        <DoorFormLink slug={home.slug} scenarioIds={scenarioIds}>
          form
        </DoorFormLink>
      </>,
    );
    expect(screen.getByRole('link', { name: 'form' })).toHaveAttribute('href', '/ev-konut/kesif');
    const card = screen.getByRole('button', { name: /Üst kat ayak sesi/ });
    await user.click(card);
    expect(card).toHaveAttribute('aria-pressed', 'true');
    expect(window.location.search).toBe('?senaryo=footsteps');
    expect(screen.getByRole('status')).toHaveTextContent('Seçiminiz: Üst kat ayak sesi');
    expect(screen.getByRole('link', { name: 'form' })).toHaveAttribute('href', '/ev-konut/kesif?senaryo=footsteps');
    // Clicking again clears the choice.
    await user.click(card);
    expect(window.location.search).toBe('');
  });

  it('swaps the cause text by building type and falls back to the general text', async () => {
    const user = userEvent.setup();
    const labels = { concrete: 'Betonarme', 'timber-clt': 'Ahşap / CLT' };
    wrap(
      <>
        <BuildingSelector
          options={[
            { id: 'concrete', label: 'Betonarme' },
            { id: 'prefab-panel', label: 'Prefabrik' },
            { id: 'unknown', label: 'Bilmiyorum' },
          ]}
          unknownHint="Yapım yılını yazın"
          scenarioIds={scenarioIds}
        />
        <VariantText general="GENEL" byType={{ concrete: 'BETON' }} labels={labels} scenarioIds={scenarioIds} />
      </>,
    );
    expect(screen.getByText('GENEL')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Betonarme'));
    expect(window.location.search).toBe('?yapi=concrete');
    expect(screen.getByText('BETON')).toBeInTheDocument();
    expect(screen.getByText('Betonarme için')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Prefabrik'));
    expect(screen.getByText('GENEL')).toBeInTheDocument();
    expect(screen.getByText('Bu yapı için genel bilgi gösteriliyor')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Bilmiyorum'));
    expect(screen.getByText('Yapım yılını yazın')).toBeInTheDocument();
  });

  it('opens in the state of a shared link and ignores invalid values', () => {
    window.history.replaceState(null, '', '/?senaryo=neighbour-wall&yapi=castle');
    wrap(
      <DoorFormLink slug={home.slug} scenarioIds={scenarioIds}>
        form
      </DoorFormLink>,
    );
    expect(screen.getByRole('link', { name: 'form' })).toHaveAttribute('href', '/ev-konut/kesif?senaryo=neighbour-wall');
  });

  it('drops invalid values from the URL on the next change and keeps unrelated params (security review)', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/?senaryo=%3Cscript%3E&yapi=castle&ses=impact');
    wrap(
      <BuildingSelector options={[{ id: 'concrete', label: 'Betonarme' }]} unknownHint="hint" scenarioIds={scenarioIds} />,
    );
    await user.click(screen.getByLabelText('Betonarme'));
    const params = new URLSearchParams(window.location.search);
    expect(params.get('senaryo')).toBeNull();
    expect(params.get('yapi')).toBe('concrete');
    expect(params.get('ses')).toBe('impact');
  });
});

describe('door page blocks', () => {
  it('labels the drawing as an example and links its parts to the knowledge centre', () => {
    wrap(<DoorDiagramFigure diagram={home.cause.diagram} parts={home.cause.parts} locale="tr" caption="Örnek şema" title="şema" />);
    expect(screen.getByText('Örnek şema')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'şema' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Yüzer döşeme nedir?' })).toHaveAttribute('href', '/bilgi-merkezi/#yuzer-doseme-nedir');
  });

  it('renders the matrix as a table and as stacked cards for phones', () => {
    const rows = [{ id: 'concrete', label: 'Betonarme', problem: 'P', direction: 'D' }];
    wrap(<BuildingMatrix rows={rows} labels={{ caption: 'Matris', system: 'Sistem', problem: 'Sorun', direction: 'Yön' }} />);
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Matris' })).toBeInTheDocument();
    expect(screen.getAllByText('Betonarme')).toHaveLength(2);
  });
});
