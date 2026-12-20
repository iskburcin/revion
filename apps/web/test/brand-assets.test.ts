/**
 * Brand system (ADR-0020): the logo vector master in @zarf/content/brand is the
 * single source of every rendering. Guards the brief's logo rules
 * (docs/brand/zarf-akustik.md §4) and catches committed SVGs that drifted from
 * the master (regenerate with `pnpm --filter @zarf/web brand:assets`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { brandColors, brandIcon, brandWordmark, iconSvg, wordmarkMarkup, wordmarkSvg } from '@zarf/content/brand';
import { describe, expect, it } from 'vitest';

const pub = (name: string) => readFileSync(join(__dirname, '..', 'public', name), 'utf8');

type Point = [number, number];

/** Vertices of each closed subpath of an absolute M/L/H/V/Z path. */
function subpaths(d: string): Point[][] {
  const out: Point[][] = [];
  let current: Point[] = [];
  let x = 0;
  let y = 0;
  for (const [, cmd, args] of d.matchAll(/([MLHVZA])([^MLHVZA]*)/g)) {
    const n = (args ?? '').trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (cmd === 'M') {
      if (current.length) out.push(current);
      [x, y] = n as Point;
      current = [[x, y]];
    } else if (cmd === 'L') [x, y] = n as Point;
    else if (cmd === 'H') x = n[0]!;
    else if (cmd === 'V') y = n[0]!;
    else if (cmd === 'A') [x, y] = [n[5]!, n[6]!];
    else if (cmd === 'Z') continue;
    current.push([x, y]);
  }
  if (current.length) out.push(current);
  return out;
}

describe('logo vector master', () => {
  const letters = subpaths(brandWordmark.letters);
  // Subpaths: Z, A, R outer, R counter, R leg, F.
  const a = letters[1]!;

  it('draws ZARF as six filled outlines on a 40-unit cap height', () => {
    expect(letters).toHaveLength(6);
    const ys = letters.flat().map(([, y]) => y);
    expect(Math.min(...ys)).toBe(0);
    expect(Math.max(...ys)).toBe(40);
  });

  it('gives the A no crossbar: its only horizontal edges are the peak and the feet', () => {
    const horizontal = a.flatMap((p, i) => {
      const q = a[(i + 1) % a.length]!;
      return p[1] === q[1] && p[0] !== q[0] ? [p[1]] : [];
    });
    expect(horizontal.length).toBeGreaterThan(0);
    for (const y of horizontal) expect([0, 40]).toContain(y);
    // A single outline (no counter subpath), so nothing can close the legs.
    expect(a.some(([, y]) => y > 0 && y < 40)).toBe(true);
  });

  it('spells the letter-spaced sub-line AKUSTİK (dotted capital İ) between two rules', () => {
    expect(brandWordmark.subline.glyphs.map((g) => g.char).join('')).toBe('AKUSTİK');
    const [left, right] = brandWordmark.rules;
    const first = brandWordmark.subline.glyphs[0]!;
    expect(left[2]).toBeLessThan(first.x);
    expect(right[0]).toBeGreaterThan(brandWordmark.subline.glyphs.at(-1)!.x);
    expect(left[0]).toBe(0);
    expect(right[2]).toBe(brandWordmark.width);
  });

  it('keeps the icon Z stroke at least 1.5 px at a 16 px favicon', () => {
    const stem = 8 * brandIcon.scale; // the Z bars are 8 units thick
    expect((stem / brandIcon.size) * 16).toBeGreaterThanOrEqual(1.5);
  });
});

describe('committed brand files match the master', () => {
  it.each([
    ['brand/zarf-akustik-light.svg', wordmarkSvg({ ink: brandColors.anthracite, accent: brandColors.bordeaux })],
    ['brand/zarf-akustik-dark.svg', wordmarkSvg({ ink: brandColors.paper, accent: brandColors.crimson })],
    ['brand/zarf-akustik-icon.svg', iconSvg()],
    ['icon.svg', iconSvg()],
    ['icon-maskable.svg', iconSvg({ maskable: true })],
  ])('%s', (file, expected) => {
    expect(pub(file)).toBe(expected);
  });

  it('rejects colours that are not #rrggbb (no markup injection)', () => {
    expect(() => wordmarkSvg({ ink: '"/><script>', accent: brandColors.bordeaux })).toThrow(/#rrggbb/);
  });

  it('og-image.svg carries the current wordmark', () => {
    expect(pub('og-image.svg')).toContain(wordmarkMarkup({ ink: brandColors.anthracite, accent: brandColors.bordeaux }));
  });

  it('keeps the maskable Z inside the 80 % safe-zone circle', () => {
    const half = Math.hypot(16 * brandIcon.maskableScale, 20 * brandIcon.maskableScale);
    expect(half).toBeLessThanOrEqual(0.4 * brandIcon.size);
  });
});
