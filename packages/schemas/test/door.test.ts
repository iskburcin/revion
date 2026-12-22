import { describe, expect, it } from 'vitest';
import {
  DOOR_QUERY,
  doorFormHref,
  doorQueryString,
  doorSchema,
  parseDoorQuery,
  preAnalysisPrefill,
  resolveDoorText,
  type DoorInput,
} from '../src';

const s = (text: string) => ({ tr: text, en: text });
const card = (id: string) => ({ id, icon: 'box', title: s(id), summary: s(id) });

const base: DoorInput = {
  id: 'building',
  slug: 'yapi-akustigi',
  order: 0,
  icon: 'home',
  label: s('Ev'),
  teaser: s('teaser'),
  scope: [s('a'), s('b'), s('c')],
  hero: { title: s('problem'), subtitle: s('sub') },
  problems: [card('a'), card('b'), card('c')],
  cause: { text: s('general cause'), diagram: 'floor-ceiling', parts: [{ label: s('1') }, { label: s('2') }] },
  approach: s('general approach'),
  variants: { concrete: { cause: s('concrete cause') }, 'light-steel': { approach: s('lgsf approach') } },
  solutions: [card('w'), card('x'), card('y'), card('z')],
  process: [{ title: s('t'), body: s('b') }],
  promise: { will: [s('a'), s('b')], wont: [s('c'), s('d')] },
  formId: 'building-v1',
};

describe('door schema (brief §5 template, ADR-0017)', () => {
  it('accepts a complete door and defaults the flags to hidden', () => {
    const door = doorSchema.parse(base);
    expect(door.showPackages).toBe(false);
    expect(door.buildingMatrix).toBe(false);
    expect(door.faqs).toEqual([]);
    expect(door.solutions[0]?.terms).toEqual([]);
  });

  it('enforces 3–5 scenario cards and 4–6 solution layers', () => {
    expect(doorSchema.safeParse({ ...base, problems: base.problems.slice(0, 2) }).success).toBe(false);
    expect(doorSchema.safeParse({ ...base, solutions: base.solutions.slice(0, 3) }).success).toBe(false);
    const seven = ['1', '2', '3', '4', '5', '6', '7'].map(card);
    expect(doorSchema.safeParse({ ...base, solutions: seven }).success).toBe(false);
  });

  it('allows at most 4 door FAQs and rejects a variant for "unknown"', () => {
    const faq = { question: s('q'), answer: s('a') };
    expect(doorSchema.safeParse({ ...base, faqs: [faq, faq, faq, faq, faq] }).success).toBe(false);
    expect(doorSchema.safeParse({ ...base, variants: { unknown: { cause: s('x') } } }).success).toBe(false);
  });
});

describe('resolveDoorText (door × building type, S42)', () => {
  const door = doorSchema.parse(base);

  it('uses the variant where it exists and the general text otherwise', () => {
    expect(resolveDoorText(door, 'concrete')).toEqual({ cause: s('concrete cause'), approach: s('general approach'), specific: true });
    expect(resolveDoorText(door, 'light-steel').approach).toEqual(s('lgsf approach'));
    expect(resolveDoorText(door, 'timber-clt')).toEqual({ cause: s('general cause'), approach: s('general approach'), specific: false });
  });

  it('treats "unknown" and no selection as general', () => {
    expect(resolveDoorText(door, 'unknown').specific).toBe(false);
    expect(resolveDoorText(door, null).cause).toEqual(s('general cause'));
  });
});

describe('door query contract (?senaryo= / ?yapi= / ?ses=)', () => {
  const ids = ['footsteps', 'neighbour-wall'];

  it('reads valid values and drops anything else', () => {
    expect(parseDoorQuery('?senaryo=footsteps&yapi=concrete', ids)).toEqual({ scenario: 'footsteps', building: 'concrete' });
    expect(parseDoorQuery('?senaryo=<script>&yapi=castle', ids)).toEqual({});
    expect(parseDoorQuery(new URLSearchParams({ yapi: 'unknown' }), ids)).toEqual({ building: 'unknown' });
  });

  it('carries the lobby noise answer (?ses=) and drops unknown noise values', () => {
    expect(parseDoorQuery('?ses=impact', ids)).toEqual({ noise: 'impact' });
    expect(parseDoorQuery('?ses=loud', ids)).toEqual({});
    expect(doorFormHref('yapi-akustigi', { scenario: 'footsteps', noise: 'impact' })).toBe('/yapi-akustigi/kesif?senaryo=footsteps&ses=impact');
  });

  it('builds the form link with the selection', () => {
    expect(DOOR_QUERY).toEqual({ scenario: 'senaryo', building: 'yapi', noise: 'ses' });
    expect(doorQueryString({})).toBe('');
    expect(doorFormHref('yapi-akustigi')).toBe('/yapi-akustigi/kesif');
    expect(doorFormHref('yapi-akustigi', { scenario: 'footsteps', building: 'light-steel' })).toBe(
      '/yapi-akustigi/kesif?senaryo=footsteps&yapi=light-steel',
    );
  });
});

describe('pre-analysis pre-fill', () => {
  const scenarios = {
    footsteps: { spaceType: 'residential', noiseType: 'impact', symptom: ['impact-above'] },
    gym: { spaceType: 'leisure' },
  } as const;

  it('maps the scenario onto the stage 1–2 fields (ADR-0023)', () => {
    expect(preAnalysisPrefill({ scenario: 'footsteps' }, scenarios)).toEqual({
      spaceType: 'residential',
      noiseType: 'impact',
      symptom: ['impact-above'],
    });
  });

  it('lets the visitor’s own ?ses= answer win over the scenario', () => {
    expect(preAnalysisPrefill({ scenario: 'gym', noise: 'airborne' }, scenarios)).toEqual({ spaceType: 'leisure', noiseType: 'airborne' });
  });

  it('ignores ?yapi= (no longer asked) and unknown scenarios', () => {
    expect(preAnalysisPrefill({ building: 'light-steel' }, scenarios)).toEqual({});
    expect(preAnalysisPrefill({ scenario: 'nope' }, scenarios)).toEqual({});
    expect(preAnalysisPrefill({})).toEqual({});
  });
});
