import { z } from 'zod';

/**
 * Zod compiles object parsers with `Function()` where it can. The site's CSP forbids that
 * (no `unsafe-eval`), so every page logged a CSP violation from the probe (ADR-0027). It lives
 * here because every content and form schema loads this module; the package is side-effect
 * free, so a separate file would be dropped from the bundle.
 */
z.config({ jitless: true });

export const LOCALES = ['tr', 'en'] as const;
export const DEFAULT_LOCALE = 'tr' satisfies Locale;
export type Locale = (typeof LOCALES)[number];

export const localeSchema = z.enum(LOCALES);

/** A string translated into every supported locale (CMS-style content). */
export const localizedStringSchema = z.object({
  tr: z.string().min(1),
  en: z.string().min(1),
});
export type LocalizedString = z.infer<typeof localizedStringSchema>;

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/** Picks the text for `locale`, falling back to the default locale. */
export function localize(value: LocalizedString, locale: Locale): string {
  return value[locale] || value[DEFAULT_LOCALE];
}
