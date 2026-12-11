import { DEFAULT_LOCALE, LOCALES, type Locale } from '@revion/schemas';

/**
 * Build-time feature flags (public: they are baked into the static export).
 *
 * `NEXT_PUBLIC_SHOW_EN=true` shows English in the language switcher. Brief v3 §12a:
 * the English site stays out of the menu until it matches the Turkish content.
 * EN pages are still built, so direct links keep working.
 */
export function isEnglishVisible(env: string | undefined = process.env.NEXT_PUBLIC_SHOW_EN): boolean {
  return env === 'true';
}

/**
 * Locales offered in the switcher. The current locale is always included, so a
 * visitor who lands on a hidden locale can still switch back.
 */
export function visibleLocales(current: Locale, showEnglish = isEnglishVisible()): Locale[] {
  return LOCALES.filter((l) => l === DEFAULT_LOCALE || l === current || (l === 'en' && showEnglish));
}
