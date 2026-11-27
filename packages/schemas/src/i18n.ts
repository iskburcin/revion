import { z } from 'zod';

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
