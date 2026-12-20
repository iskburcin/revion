/**
 * Palette (Z1 brand system, ADR-0020): WCAG 2.2 AA contrast of the design tokens
 * in globals.css for both themes, the brand colours they mirror, and the admin
 * theme's accent scale. Text ≥ 4.5:1 (SC 1.4.3), control boundaries and
 * graphics ≥ 3:1 (SC 1.4.11).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { brandColors } from '@zarf/content/brand';
import { describe, expect, it } from 'vitest';

const css = readFileSync(join(__dirname, '..', 'src', 'app', 'globals.css'), 'utf8');
const adminScss = readFileSync(join(__dirname, '..', '..', 'cms', 'src', 'app', '(payload)', 'custom.scss'), 'utf8');

function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  const body = css.slice(start, css.indexOf('\n}', start));
  const vars: Record<string, string> = {};
  for (const [, name, value] of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) vars[name!] = value!.trim();
  // Resolve one level of var(--x) references.
  for (const [k, v] of Object.entries(vars)) {
    const ref = /^var\(--([\w-]+)\)$/.exec(v);
    if (ref && vars[ref[1]!]) vars[k] = vars[ref[1]!]!;
  }
  return vars;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

const themes = { light: block(':root'), dark: block('.dark') };
const BACKGROUNDS = ['bg', 'surface', 'surface-2'] as const;

describe.each(Object.entries(themes))('%s theme', (_, t) => {
  it.each(['ink', 'muted', 'accent', 'danger', 'success'])('text token --%s is AA (≥ 4.5:1) on every background', (token) => {
    for (const bg of BACKGROUNDS) expect(contrast(t[token]!, t[bg]!), `${token} on ${bg}`).toBeGreaterThanOrEqual(4.5);
  });

  it('accent-ink on accent (buttons) is AA', () => {
    expect(contrast(t['accent-ink']!, t.accent!)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(['border-strong', 'focus', 'path-airborne', 'path-impact', 'path-vibration'])(
    'non-text token --%s is ≥ 3:1 on every background',
    (token) => {
      for (const bg of BACKGROUNDS) expect(contrast(t[token]!, t[bg]!), `${token} on ${bg}`).toBeGreaterThanOrEqual(3);
    },
  );
});

describe('brand colours', () => {
  it('the web tokens mirror @zarf/content/brand', () => {
    expect(themes.light.bg).toBe(brandColors.paper);
    expect(themes.light.ink).toBe(brandColors.anthracite);
    expect(themes.light.accent).toBe(brandColors.bordeaux);
    expect(themes.dark.bg).toBe(brandColors.night);
    expect(themes.dark.accent).toBe(brandColors.crimson);
  });

  it('the old amber/copper accent and the old logo colours are gone', () => {
    for (const old of ['#8a5d1c', '#d9a85c', '#f8395b', '#0c1830', 'brand-pulse', 'brand-navy', '--font-anton', '--font-fraunces']) {
      expect(css).not.toContain(old);
      expect(adminScss).not.toContain(old);
    }
    expect(adminScss).not.toMatch(/@fontsource\/anton|fraunces/);
  });

  it('the admin accent scale is anchored on the same bordeaux and crimson', () => {
    const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ');
    expect(adminScss).toContain(`--color-success-600: rgb(${rgb(brandColors.bordeaux)});`);
    expect(adminScss).toContain(`--color-success-400: rgb(${rgb(brandColors.crimson)});`);
  });
});
