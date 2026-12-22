import { knowledgeTopics, siteFaqs } from '@zarf/content';

/** Base path ("/zarf-akustik" on github.io, "" on a custom domain). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Prefixes a public asset path (sw.js, icons, manifest) with the base path. */
export function asset(path: string): string {
  return `${BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Origin for canonical/OG tags; next.config.ts always sets it (scripts/site-address.mjs). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://iskburcin.github.io').replace(/\/$/, '');

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${asset(path)}`;
}

/** The FAQ page (ZARF brief §6.8); each entry has its permanent `#slug`. */
const FAQ_PATH = '/sss/';
const KNOWLEDGE_PATH = '/bilgi-merkezi/';

/** Locale-relative path of a knowledge-centre article. */
export function articlePath(slug: string): string {
  return `${KNOWLEDGE_PATH}${slug}/`;
}

/**
 * Where a question is answered (ADR-0026): an article section or an FAQ entry. `slug` is a
 * topic slug (glossary, door pages, form) or an FAQ slug; anything else falls back to the
 * knowledge-centre index. Locale-relative: pass it to the i18n `Link`.
 * Looked up on call, not in a module-level map, so pages that only need `asset()` do not
 * ship the topic list.
 */
export function knowledgeHref(slug: string): string {
  const topic = knowledgeTopics.find((item) => item.slug === slug);
  if (topic?.article) return `${articlePath(topic.article)}#${topic.slug}`;
  const faq = topic?.faq ?? siteFaqs.find((item) => item.slug === slug)?.slug;
  return faq ? `${FAQ_PATH}#${faq}` : KNOWLEDGE_PATH;
}

/** True when the question is answered on the FAQ page, which carries its FAQPage data. */
export function isOnFaqPage(slug: string): boolean {
  return knowledgeHref(slug).startsWith(FAQ_PATH);
}
