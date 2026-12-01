import { z } from 'zod';
import { doorIdSchema } from './door';
import { LOCALES, localeSchema, type Locale } from './i18n';

/**
 * CMS content model constants (docs/private/developer/08-cms-content-model.md §8.1).
 * The CMS `select` options and the website renderers both import these, so a
 * new value is added in exactly one place (+ an `ALTER TYPE … ADD VALUE` migration).
 */
export const CATEGORY_SCOPES = ['blog', 'project', 'both'] as const;
export type CategoryScope = (typeof CATEGORY_SCOPES)[number];

export const PROJECT_TEMPLATES = ['gallery-first', 'story', 'before-after'] as const;
export type ProjectTemplate = (typeof PROJECT_TEMPLATES)[number];

export const BLOG_TEMPLATES = ['standard', 'guide'] as const;
export type BlogTemplate = (typeof BLOG_TEMPLATES)[number];

/** Collections that can be referenced from pages and forms (§8.5). */
export const REFERENCE_TARGETS = ['projects', 'blog-posts'] as const;
export type ReferenceTarget = (typeof REFERENCE_TARGETS)[number];

/** Turkish provinces by licence-plate code (stable keys for the project location). */
export const TR_PROVINCES = [
  'Adana',
  'Adıyaman',
  'Afyonkarahisar',
  'Ağrı',
  'Amasya',
  'Ankara',
  'Antalya',
  'Artvin',
  'Aydın',
  'Balıkesir',
  'Bilecik',
  'Bingöl',
  'Bitlis',
  'Bolu',
  'Burdur',
  'Bursa',
  'Çanakkale',
  'Çankırı',
  'Çorum',
  'Denizli',
  'Diyarbakır',
  'Edirne',
  'Elazığ',
  'Erzincan',
  'Erzurum',
  'Eskişehir',
  'Gaziantep',
  'Giresun',
  'Gümüşhane',
  'Hakkâri',
  'Hatay',
  'Isparta',
  'Mersin',
  'İstanbul',
  'İzmir',
  'Kars',
  'Kastamonu',
  'Kayseri',
  'Kırklareli',
  'Kırşehir',
  'Kocaeli',
  'Konya',
  'Kütahya',
  'Malatya',
  'Manisa',
  'Kahramanmaraş',
  'Mardin',
  'Muğla',
  'Muş',
  'Nevşehir',
  'Niğde',
  'Ordu',
  'Rize',
  'Sakarya',
  'Samsun',
  'Siirt',
  'Sinop',
  'Sivas',
  'Tekirdağ',
  'Tokat',
  'Trabzon',
  'Tunceli',
  'Şanlıurfa',
  'Uşak',
  'Van',
  'Yozgat',
  'Zonguldak',
  'Aksaray',
  'Bayburt',
  'Karaman',
  'Kırıkkale',
  'Batman',
  'Şırnak',
  'Bartın',
  'Ardahan',
  'Iğdır',
  'Yalova',
  'Karabük',
  'Kilis',
  'Osmaniye',
  'Düzce',
] as const;
/** Plate code ("01" … "81") → province name. */
export const provinceCode = (index: number): string => String(index + 1).padStart(2, '0');
export const TR_PROVINCE_OPTIONS = TR_PROVINCES.map((name, i) => ({
  value: `tr-${provinceCode(i)}`,
  label: name,
}));

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const categoryRefSchema = z.object({ slug, name: z.string().min(1) });
export type CategoryRef = z.infer<typeof categoryRefSchema>;

const imageSchema = z.object({
  src: z.string().min(1),
  alt: z.string(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});

/** A published portfolio project in ONE locale, as the website consumes it. */
export const projectSchema = z.object({
  slug,
  locale: localeSchema,
  title: z.string().min(1),
  summary: z.string().min(1).max(300),
  body: z.string().min(1),
  template: z.enum(PROJECT_TEMPLATES),
  doors: z.array(doorIdSchema).min(1),
  categories: z.array(categoryRefSchema).default([]),
  cover: imageSchema,
  gallery: z.array(imageSchema.extend({ caption: z.string().optional() })).default([]),
  beforeAfter: z
    .array(z.object({ before: imageSchema, after: imageSchema, caption: z.string().optional() }))
    .default([]),
  city: z.string().optional(),
  district: z.string().max(60).optional(),
  year: z.number().int().min(1990).optional(),
  publishedAt: z.iso.date(),
});
export type Project = z.infer<typeof projectSchema>;

/** One curated placement row (doors.featured, site-settings.lobbyFeatured). */
export interface FeaturedRow<T> {
  readonly item: T | null;
  readonly showIn: readonly Locale[];
}

/**
 * Resolves curated references for one locale (§8.5 resolution rules), pure:
 *  - a row is shown only if the locale is in `showIn` and the target is available in that locale
 *    (`isAvailable` decides: published + non-empty localized text read WITHOUT fallback);
 *  - deleted targets (item = null) are dropped;
 *  - duplicates keep their first occurrence; order is array order; capped at `maxRows`.
 */
export function resolveRefs<T>(
  rows: readonly FeaturedRow<T>[] | null | undefined,
  locale: Locale,
  options: {
    isAvailable: (item: T, locale: Locale) => boolean;
    keyOf: (item: T) => string;
    maxRows?: number;
  },
): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const row of rows ?? []) {
    if (!row.item || !row.showIn.includes(locale)) continue;
    const key = options.keyOf(row.item);
    if (seen.has(key) || !options.isAvailable(row.item, locale)) continue;
    seen.add(key);
    out.push(row.item);
    if (options.maxRows && out.length >= options.maxRows) break;
  }
  return out;
}

export const ALL_LOCALES: readonly Locale[] = LOCALES;
