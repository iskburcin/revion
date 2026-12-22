import { DEFAULT_LOCALE, LOCALES } from '@zarf/schemas';
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  // Static export has no middleware: the locale is always in the URL.
  localePrefix: 'always',
  // …so no NEXT_LOCALE cookie either: the site sets no cookies (cookie policy, ADR-0028).
  localeCookie: false,
});
