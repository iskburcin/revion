import type { BlogPost, Locale } from '@zarf/schemas';
import { acousticFoam } from './akustik-sunger';
import { pipework } from './boru-tesisati';
import { impactSound } from './darbe-sesi';
import { decibels } from './db-dba-dbc';
import { pumpRoom } from './hidrofor-pompa-dairesi';
import { massSpringMass } from './kutle-yay-kutle';
import { machineBase } from './makine-kaidesi';
import { measurement } from './olcum-sureci';
import { soundBridge } from './ses-koprusu';
import type { Article } from './types';
import { floatingFloor } from './yuzer-doseme';

/** The curated set (ZARF brief §6.7), in display order (index, door pages, "related" lists). */
export const articles: readonly Article[] = [
  pumpRoom,
  machineBase,
  pipework,
  impactSound,
  massSpringMass,
  acousticFoam,
  floatingFloor,
  soundBridge,
  decibels,
  measurement,
];

const WORDS_PER_MINUTE = 200;

export type PostInput = Omit<BlogPost, 'locale' | 'author' | 'categories' | 'template' | 'cover'>;

/** One language of the set in the shape of the CMS `blog-posts` collection. */
function toPosts(locale: Locale): PostInput[] {
  return articles.map(({ slug, doors, publishedAt, [locale]: text }) => ({
    slug,
    doors: [...doors],
    publishedAt,
    title: text.title,
    excerpt: text.excerpt,
    seo: { ...text.seo },
    category: text.category,
    tags: [...text.tags],
    body: text.body,
    readingMinutes: Math.max(1, Math.ceil(text.body.split(/\s+/).length / WORDS_PER_MINUTE)),
  }));
}

export const postsTr: PostInput[] = toPosts('tr');
export const postsEn: PostInput[] = toPosts('en');

/**
 * Retired blog URLs (`/blog/<old>/`) → the article that took over their content (ADR-0026).
 * Static hosting has no 301, so the build renders a redirect page for each.
 */
export const legacyPostSlugs: Readonly<Record<string, string>> = {
  'darbe-sesi-ve-hava-dogusu-ses-farki': impactSound.slug,
  'duvar-tipinizi-nasil-anlarsiniz': massSpringMass.slug,
  'apartmanda-asansor-ve-hidrofor-gurultusu': pumpRoom.slug,
  'celik-ve-betonarme-yapilarda-ses-yalitimi': massSpringMass.slug,
  'endustriyel-gurultu-ve-ses-basinci': pumpRoom.slug,
};
