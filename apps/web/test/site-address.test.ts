import { describe, expect, it } from 'vitest';
import { SITE_URL } from '@/lib/paths';
import { DEFAULT_ORIGIN, resolveSiteAddress } from '../scripts/site-address.mjs';
import { auditPages, auditSitemap, readPage } from '../scripts/seo-audit.mjs';

const resolve = (origin?: string, basePath?: string) => resolveSiteAddress({ NEXT_PUBLIC_SITE_URL: origin, NEXT_PUBLIC_BASE_PATH: basePath });

describe('site address (ADR-0027)', () => {
  it('accepts github.io with a base path, a custom domain without one, and localhost', () => {
    expect(resolve(undefined, '/zarf-akustik')).toEqual({ origin: DEFAULT_ORIGIN, basePath: '/zarf-akustik' });
    expect(resolve('https://www.example.com/', '')).toEqual({ origin: 'https://www.example.com', basePath: '' });
    expect(resolve('http://localhost:3500', '/zarf')).toEqual({ origin: 'http://localhost:3500', basePath: '/zarf' });
    expect(SITE_URL).toBe(DEFAULT_ORIGIN);
  });

  it.each([
    ['www.example.com', '', /not a URL/],
    ['http://www.example.com', '', /https/],
    ['https://www.example.com/zarf', '', /without a path/],
    ['https://www.example.com', '/zarf-akustik', /empty on a custom domain/],
    [undefined, 'zarf-akustik', /must be empty or like/],
    [undefined, '/zarf-akustik/', /must be empty or like/],
  ])('rejects %s + "%s"', (origin, basePath, message) => {
    expect(() => resolve(origin, basePath)).toThrow(message);
  });
});

it('rejects SITE_URL set to github.io in CI, where the base path would be lost', () => {
  const env = { CI: 'true', NEXT_PUBLIC_SITE_URL: DEFAULT_ORIGIN, NEXT_PUBLIC_BASE_PATH: '' };
  expect(() => resolveSiteAddress(env)).toThrow(/delete the SITE_URL variable/);
  expect(resolveSiteAddress({ ...env, NEXT_PUBLIC_BASE_PATH: '/zarf-akustik' }).basePath).toBe('/zarf-akustik');
});

describe('seo audit', () => {
  const address = { origin: 'https://www.example.com', basePath: '' };
  const html = ({ canonical = 'https://www.example.com/tr/', link = '/tr/', head = '' } = {}) =>
    `<head><title>Başlık</title><meta name="description" content="${'a'.repeat(100)}"><link rel="canonical" href="${canonical}">${['tr', 'en', 'x-default']
      .map((l) => `<link rel="alternate" hrefLang="${l}" href="https://www.example.com/tr/">`)
      .join('')}<meta property="og:url" content="${canonical}"><meta property="og:image" content="https://www.example.com/og.png">${head}</head><h1 id="ust">A</h1><a href="${link}">x</a>`;
  const audit = (page: string) => auditPages(new Map([['/tr/', readPage(page)]]), address, (path: string) => path === '/og.png');

  it('passes a correct page', () => {
    expect(audit(html())).toEqual([]);
    expect(audit(html({ link: '#ust' }))).toEqual([]);
  });

  it('reports a leftover address, a dead link and a missing anchor', () => {
    expect(audit(html({ canonical: 'https://iskburcin.github.io/zarf-akustik/tr/' })).join()).toMatch(/canonical is not on https:\/\/www\.example\.com/);
    expect(audit(html({ link: '/tr/yok/' })).join()).toMatch(/missing file/);
    expect(audit(html({ link: '/tr/#yok' })).join()).toMatch(/missing #id/);
  });

  it('compares the sitemap with the indexable pages', () => {
    const pages = new Map([
      ['/tr/', readPage(html())],
      ['/tr/kvkk/', readPage(html({ head: '<meta name="robots" content="noindex, follow">' }))],
    ]);
    expect(auditSitemap('<loc>https://www.example.com/tr/</loc>', pages, address)).toEqual([]);
    expect(auditSitemap('<loc>https://www.example.com/tr/kvkk/</loc>', pages, address)).toHaveLength(2);
  });
});
