import { servicePages, technicalSystems, workProcess } from '@zarf/content';
import { DRAWING_IDS, PROCESS_STEP_IDS, SYSTEM_IDS, type Drawing } from '@zarf/schemas';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import en from '../messages/en.json';
import tr from '../messages/tr.json';
import { DRAWINGS } from '@/components/systems/drawings';
import { SystemFigure } from '@/components/systems/system-figure';
import { getContent, StaticContentRepository, defaultSources } from '@/lib/content/static-repository';

const content = getContent();
const pages = content.getServicePages();
const drawings: Drawing[] = [
  ...content.listTechnicalSystems().map((s) => s.drawing),
  ...pages.building.surfaces.flatMap((s) => (typeof s.drawing === 'string' ? [] : [s.drawing])),
  pages.commercial.boxInBox.drawing,
  pages.commercial.reverberation.drawing,
];

describe('technical drawings (brand doc §5.4, ADR-0025)', () => {
  it('covers the eight systems in the agreed order, and every drawing is used once', () => {
    expect(content.listTechnicalSystems().map((s) => s.id)).toEqual([...SYSTEM_IDS]);
    expect(drawings.map((d) => d.id).sort()).toEqual([...DRAWING_IDS].sort());
  });

  it.each(drawings.map((d) => [d.id, d] as const))('%s: numbered callouts match the legend, with one accessible name', (id, drawing) => {
    expect(DRAWINGS[id].callouts).toHaveLength(drawing.parts.length);
    const { container } = render(<SystemFigure drawing={drawing} locale="tr" caption="Şematik" />);
    expect(screen.getByRole('img', { name: drawing.alt.tr })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(drawing.parts.length);
    // Every url(#id) resolves inside the same SVG.
    const refs = [...container.innerHTML.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]!);
    for (const ref of refs) expect(container.querySelector(`[id="${ref}"]`), ref).not.toBeNull();
  });

  it('keeps ids unique when two drawings share a page', () => {
    const { container } = render(
      <>
        <SystemFigure drawing={drawings[0]!} locale="tr" caption="a" />
        <SystemFigure drawing={drawings[3]!} locale="tr" caption="b" />
      </>,
    );
    const ids = [...container.querySelectorAll('[id]')].map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('copy rules (brand doc §3)', () => {
  const copy = JSON.stringify([technicalSystems, servicePages, workProcess], (key, value: unknown) => (['id', 'slug', 'drawing', 'system', 'scenario'].includes(key) && typeof value === 'string' ? undefined : value));

  it('has no figures and no absolute claims', () => {
    expect(copy.match(/.{0,30}\d.{0,30}/g) ?? []).toEqual([]);
    expect(copy).not.toMatch(/garanti|guarantee|sıfır ses|tamamen kes|%|TÜRKAK|mühendis|engineer/i);
  });
});

describe('process and measurement (brief §6.3, §7)', () => {
  it('has the seven steps; only the measurement step is conditional', () => {
    expect(workProcess.steps.map((s) => s.id)).toEqual([...PROCESS_STEP_IDS]);
    expect(content.getWorkProcess().steps.filter((s) => s.conditional).map((s) => s.id)).toEqual(['measure']);
  });

  it('says plainly that ZARF is not accredited and preliminary checks are not a report', () => {
    const { statement, types } = content.getWorkProcess().measurement;
    expect(statement.tr).toContain('akredite bir ölçüm kuruluşu değildir');
    expect(statement.en).toContain('not an accredited measurement body');
    const preliminary = types.find((t) => t.kind === 'preliminary')!;
    expect(preliminary.limit.tr).toContain('Akredite ölçüm raporu değildir');
    expect(types.find((t) => t.kind === 'accredited')!.who.tr).not.toContain('ZARF');
  });

  it('keeps the process copy in one place: the message catalogues hold no steps', () => {
    expect(tr.home.process).not.toHaveProperty('steps');
    expect(en.home.process).not.toHaveProperty('steps');
  });
});

describe('service pages cover their door', () => {
  it('gives every scenario of every door a place on its page', () => {
    const ids = (door: 'mechanical' | 'building' | 'commercial') => content.getDoor(door).problems.map((p) => p.id).sort();
    expect(pages.mechanical.equipment.map((e) => e.scenario).sort()).toEqual(ids('mechanical'));
    // "steel-structure" and "new-build" have their own sections with their own form links.
    expect([...pages.building.kinds.flatMap((k) => k.scenarios), 'steel-structure', 'new-build'].sort()).toEqual(ids('building'));
    expect(pages.commercial.venues.map((v) => v.scenario).sort()).toEqual(ids('commercial'));
  });

  it('shows every solution of the mechanical door in one of the stages', () => {
    expect(pages.mechanical.stages.flatMap((s) => s.solutions).sort()).toEqual(content.getDoor('mechanical').solutions.map((s) => s.id).sort());
  });

  it('fails the build when a page points at an unknown scenario', () => {
    const broken = structuredClone(servicePages);
    broken.commercial.venues[0]!.scenario = 'renamed';
    expect(() => new StaticContentRepository({ ...defaultSources, servicePages: broken })).toThrow(/renamed/);
  });
});
