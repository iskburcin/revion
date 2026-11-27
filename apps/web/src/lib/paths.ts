/** Base path ("/revion" on github.io, "" on a custom domain). */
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
