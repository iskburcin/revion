/**
 * The public address of the build, in one place (ADR-0027).
 *
 *   NEXT_PUBLIC_SITE_URL   origin only, e.g. https://www.zarfakustik.com
 *   NEXT_PUBLIC_BASE_PATH  "/zarf-akustik" on github.io, "" on a custom domain
 *
 * CI derives both from one repository variable, `SITE_URL` (.github/workflows/ci.yml).
 * A wrong pair breaks every asset or every canonical URL without failing the build,
 * so it is rejected here.
 */
export const DEFAULT_ORIGIN = 'https://iskburcin.github.io';

const LOCAL_HOST = /^(localhost|127\.0\.0\.1)$/;

/** @param {Record<string, string | undefined>} env */
export function resolveSiteAddress(env = process.env) {
  const rawOrigin = env.NEXT_PUBLIC_SITE_URL || DEFAULT_ORIGIN;
  const basePath = env.NEXT_PUBLIC_BASE_PATH ?? '';
  if (!URL.canParse(rawOrigin)) throw new Error(`NEXT_PUBLIC_SITE_URL is not a URL: "${rawOrigin}"`);
  const url = new URL(rawOrigin);
  const local = LOCAL_HOST.test(url.hostname);
  if (url.pathname !== '/' || url.search || url.hash || url.username) {
    throw new Error(`NEXT_PUBLIC_SITE_URL must be an origin without a path: "${rawOrigin}"`);
  }
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) {
    throw new Error(`NEXT_PUBLIC_SITE_URL must use https: "${rawOrigin}"`);
  }
  if (basePath && !/^(\/[A-Za-z0-9._-]+)+$/.test(basePath)) {
    throw new Error(`NEXT_PUBLIC_BASE_PATH must be empty or like "/zarf-akustik": "${basePath}"`);
  }
  if (basePath && !local && !url.hostname.endsWith('.github.io')) {
    throw new Error(`NEXT_PUBLIC_BASE_PATH must be empty on a custom domain (${url.hostname}), got "${basePath}"`);
  }
  // Explicit github.io address in SITE_URL: CI would drop the base path and deploy a site without assets.
  if (!basePath && env.NEXT_PUBLIC_SITE_URL && env.CI && url.hostname.endsWith('.github.io')) {
    throw new Error('A github.io address needs a base path: delete the SITE_URL variable instead of setting it to github.io');
  }
  return { origin: url.origin, basePath };
}
