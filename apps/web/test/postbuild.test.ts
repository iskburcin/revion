import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
// @ts-expect-error -- plain ESM build script without type declarations
import { buildCsp, flattenedSegmentTargets, injectCsp, inlineScriptHashes, shouldPrecache, toUrlPath } from '../scripts/postbuild.mjs';

const sha = (s: string) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`;

describe('postbuild CSP', () => {
  const html = '<html><head><meta charset="utf-8"></head><body><script>a()</script><script src="/x.js"></script><script type="application/ld+json">{"a":1}</script><script>a()</script></body></html>';

  it('hashes unique executable inline scripts only', () => {
    expect(inlineScriptHashes(html)).toEqual([sha('a()')]);
  });

  it('never allows unsafe-inline/unsafe-eval for scripts', () => {
    const csp = buildCsp([sha('a()')]);
    const scriptSrc = csp.split('; ').find((d: string) => d.startsWith('script-src'));
    expect(scriptSrc).not.toMatch(/unsafe-(inline|eval)/);
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain('frame-src https://www.google.com');
  });

  it('injects the meta tag first in <head>, once', () => {
    const out = injectCsp(html);
    expect(out).toMatch(/^<html><head><meta http-equiv="Content-Security-Policy"/);
    expect(injectCsp(out)).toBe(out);
  });
});

describe('postbuild service-worker manifest', () => {
  it('maps files to URL paths under the base path', () => {
    expect(toUrlPath('/out', '/out/tr/index.html', '/zarf-akustik')).toBe('/zarf-akustik/tr/');
    expect(toUrlPath('/out', '/out/_next/static/a.js', '')).toBe('/_next/static/a.js');
  });

  it('excludes maps, the worker itself and RSC payloads', () => {
    expect(shouldPrecache('/zarf-akustik/sw.js')).toBe(false);
    expect(shouldPrecache('/zarf-akustik/sw-manifest.js')).toBe(false);
    expect(shouldPrecache('/a.js.map')).toBe(false);
    expect(shouldPrecache('/tr/index.txt')).toBe(false);
    expect(shouldPrecache('/tr/')).toBe(true);
  });

  it('flattens nested segment prefetch files', () => {
    expect(
      flattenedSegmentTargets(['tr/ev/__next.$d$locale/$d$door/__PAGE__.txt', 'tr/__next.$d$locale/__PAGE__.txt', 'tr/index.html']),
    ).toEqual([
      ['tr/ev/__next.$d$locale/$d$door/__PAGE__.txt', 'tr/ev/__next.$d$locale.$d$door.__PAGE__.txt'],
      ['tr/__next.$d$locale/__PAGE__.txt', 'tr/__next.$d$locale.__PAGE__.txt'],
    ]);
  });
});
