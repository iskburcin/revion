import type { DoorId } from '@zarf/schemas';

/** One language of an article. `body` is Markdown; `## Heading {#id}` gives a section a permanent anchor. */
export interface ArticleText {
  readonly title: string;
  /** Lead paragraph; also the summary in lists. */
  readonly excerpt: string;
  /** `<title>` (≤ 70) and meta description (≤ 160); same limits as the CMS `seo` group. */
  readonly seo: { readonly title: string; readonly description: string };
  readonly category: string;
  readonly tags: readonly string[];
  readonly body: string;
}

/**
 * One knowledge-centre article (ZARF brief §6.7, ADR-0026), both languages side by side.
 * It becomes one `BlogPost` per locale, so the CMS `blog-posts` collection keeps its shape.
 */
export interface Article {
  readonly slug: string;
  /** Related services; the first one is the main service link. */
  readonly doors: readonly [DoorId, ...DoorId[]];
  readonly publishedAt: string;
  readonly tr: ArticleText;
  readonly en: ArticleText;
}

/** The three groups of the knowledge-centre index (also the CMS categories). */
export const ARTICLE_CATEGORIES = {
  mechanical: { tr: 'Mekanik ekipman ve titreşim', en: 'Mechanical equipment and vibration' },
  building: { tr: 'Yapı ve ses yalıtımı', en: 'Buildings and sound insulation' },
  measurement: { tr: 'Ölçüm ve değerlendirme', en: 'Measurement and assessment' },
} as const;

/** First publication of the curated set. */
export const PUBLISHED_AT = '2026-12-22';
