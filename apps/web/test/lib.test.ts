import { StorageError } from '@zarf/storage';
import { describe, expect, it, vi } from 'vitest';
import { getContent } from '@/lib/content/static-repository';
import { mapsDirectionsUrl, mapsEmbedUrl } from '@/lib/maps';
import { openZarfDb } from '@/lib/offline/db';
import { IndexedDbStorageProvider } from '@/lib/offline/indexeddb-storage-provider';
import { currentPolicy, writeOptOut } from '@/lib/offline/persistence-policy';
import { absoluteUrl, asset } from '@/lib/paths';
import { alternates, articleJsonLd, localBusinessJsonLd, pageMetadata, serializeJsonLd } from '@/lib/seo';
import { getClientServices, setClientServices } from '@/lib/services';
import { cn, formatBytes } from '@/lib/utils';

describe('seo', () => {
  it('escapes "<" in JSON-LD so it cannot break out of the script tag', () => {
    expect(serializeJsonLd({ a: '</script><script>alert(1)</script>' })).not.toContain('<');
  });

  it('builds canonical + hreflang alternates per locale', () => {
    const alt = alternates('en', '/sss');
    expect(alt?.canonical).toBe(absoluteUrl('/en/sss/'));
    expect(alt?.languages).toEqual({ tr: absoluteUrl('/tr/sss/'), en: absoluteUrl('/en/sss/') });
    expect(alternates('tr', '/')?.canonical).toBe(absoluteUrl('/tr/'));
  });

  it('builds page metadata with Open Graph', () => {
    const meta = pageMetadata({ locale: 'tr', path: '/iletisim', title: 'T', description: 'D' });
    expect(meta.openGraph).toMatchObject({ locale: 'tr_TR', title: 'T', type: 'website' });
  });

  it('builds LocalBusiness and Article JSON-LD without WhatsApp in sameAs', () => {
    const content = getContent();
    const business = localBusinessJsonLd(content.getSiteConfig(), 'tr');
    expect(business.sameAs.some((u) => u.includes('wa.me'))).toBe(false);
    const post = content.listPosts('en')[0]!;
    expect(articleJsonLd(post)).toMatchObject({ headline: post.title, inLanguage: 'en', mainEntityOfPage: absoluteUrl(`/en/bilgi-merkezi/${post.slug}/`) });
  });
});

describe('paths, maps, utils', () => {
  it('prefixes assets with the base path', () => {
    expect(asset('/sw.js')).toBe(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/sw.js`);
    expect(asset('icon.svg')).toMatch(/\/icon\.svg$/);
  });

  it('builds maps URLs with encoded queries', () => {
    expect(mapsEmbedUrl('İstanbul & Co', 'tr')).toBe('https://www.google.com/maps?q=%C4%B0stanbul%20%26%20Co&hl=tr&output=embed');
    expect(mapsDirectionsUrl({ lat: 41, lng: 29, mapsQuery: 'x' })).toBe('https://www.google.com/maps/dir/?api=1&destination=41%2C29');
    expect(mapsDirectionsUrl({ mapsQuery: 'No:9, Karacabey' })).toBe('https://www.google.com/maps/dir/?api=1&destination=No%3A9%2C%20Karacabey');
  });

  it('merges classes and formats bytes', () => {
    expect(cn('p-2', 'p-4', undefined, null)).toBe('p-4');
    expect(formatBytes(500, 'tr')).toBe('500 B');
    expect(formatBytes(50 * 1024 * 1024, 'en')).toBe('50 MB');
    expect(formatBytes(1536, 'en')).toBe('1.5 KB');
  });
});

describe('persistence policy (browser)', () => {
  it('derives the policy from the current hostname and opt-out flag', () => {
    writeOptOut(window.localStorage, true);
    expect(currentPolicy()).toMatchObject({ draftsEnabled: false, persistPii: true });
    writeOptOut(window.localStorage, false);
    expect(currentPolicy().draftsEnabled).toBe(true);
  });

  it('swallows storage errors when writing the opt-out', () => {
    const broken = { setItem: () => { throw new Error('blocked'); }, removeItem: () => { throw new Error('blocked'); } };
    expect(() => writeOptOut(broken, true)).not.toThrow();
    expect(() => writeOptOut(broken, false)).not.toThrow();
  });
});

describe('client services composition root', () => {
  it('uses persistent adapters when IndexedDB exists and caches them', () => {
    setClientServices(undefined);
    const services = getClientServices();
    expect(services.persistent).toBe(true);
    expect(getClientServices()).toBe(services);
  });

  it('falls back to memory adapters without IndexedDB', async () => {
    setClientServices(undefined);
    const original = globalThis.indexedDB;
    // @ts-expect-error -- simulate private mode / unsupported browser
    delete globalThis.indexedDB;
    try {
      const services = getClientServices();
      expect(services.persistent).toBe(false);
      const form = getContent().getForm('building-v1');
      await expect(services.leads.submit({ form, answers: {}, files: [], locale: 'tr', honeypot: '' })).rejects.toThrow();
    } finally {
      globalThis.indexedDB = original;
      setClientServices(undefined);
    }
  });
});

describe('IndexedDbStorageProvider errors', () => {
  const meta = { key: 'k', owner: 'o', name: 'a.jpg', type: 'image/jpeg', size: 1, kind: 'jpeg' };

  it('maps QuotaExceededError to quota_exceeded', async () => {
    const db = await openZarfDb('zarf-quota-test');
    vi.spyOn(db, 'put').mockRejectedValueOnce(new DOMException('full', 'QuotaExceededError'));
    const provider = new IndexedDbStorageProvider(async () => db);
    await expect(provider.put(meta, new Blob(['a']))).rejects.toMatchObject({ code: 'quota_exceeded' });
  });

  it('maps other failures to unavailable', async () => {
    const db = await openZarfDb('zarf-quota-test-2');
    vi.spyOn(db, 'put').mockRejectedValueOnce(new Error('boom'));
    const provider = new IndexedDbStorageProvider(async () => db);
    const error = await provider.put(meta, new Blob(['a'])).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(StorageError);
    expect(error).toMatchObject({ code: 'unavailable' });
  });
});
