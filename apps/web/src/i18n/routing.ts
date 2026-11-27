import { DEFAULT_LOCALE, LOCALES } from '@revion/schemas';
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  // Static export has no middleware: the locale is always in the URL.
  localePrefix: 'always',
});
