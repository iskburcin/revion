import type { LocalizedString } from '@revion/schemas';

/** Shorthand for bilingual content: t('Türkçe', 'English'). */
export const t = (tr: string, en: string): LocalizedString => ({ tr, en });
