import type { Locale } from '@zarf/schemas';
import { asset } from '../paths';

/** `/a/`, `/a/b/`, `/a/b/#c`: lowercase ASCII segments only (no dots, no `//`, no query). */
const SITE_PATH = /^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\/?(?:#[a-z0-9-]+)?$/;

/**
 * Article bodies link inside the site without a language (`/yapi-akustigi/`), so one text
 * works on any base path. Adds base path + locale; every other link is left as it is.
 */
export function articleHrefResolver(locale: Locale): (href: string) => string {
  return (href) => (SITE_PATH.test(href) ? asset(`/${locale}${href}`) : href);
}
