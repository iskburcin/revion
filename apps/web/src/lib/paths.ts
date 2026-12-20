/** Base path ("/zarf-akustik" on github.io, "" on a custom domain). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Prefixes a public asset path (sw.js, icons, manifest) with the base path. */
export function asset(path: string): string {
  return `${BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Absolute site URL for canonical/OG tags. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://iskburcin.github.io').replace(/\/$/, '');

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${asset(path)}`;
}

/**
 * Knowledge-centre address of an answer (brief §7.1: permanent `#anchor` per question).
 * Locale-relative: pass it to the i18n `Link`.
 */
export function knowledgeHref(slug: string): string {
  return `/bilgi-merkezi/#${slug}`;
}
