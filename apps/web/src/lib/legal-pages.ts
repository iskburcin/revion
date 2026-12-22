import { isLegalPageFinal, localize, type LegalPage, type LegalPageSlug, type Locale } from '@zarf/schemas';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { getContent } from './content/static-repository';
import { pageMetadata } from './seo';
import { legalPagePath } from './site-links';

/**
 * Route helpers for the nine corporate/legal pages (Z7, ADR-0024). Each page has its own
 * folder under app/[locale]/<slug>/ (static export), and they all share these helpers.
 */

export { legalPagePath };

export function getLegalPageOrThrow(slug: LegalPageSlug): LegalPage {
  const page = getContent().getLegalPage(slug);
  if (!page) notFound();
  return page;
}

/**
 * Metadata for a legal page. Drafts are `noindex` (and left out of the sitemap) until a
 * lawyer approves them (plan Ç4): a draft must not be found as the binding text.
 */
export async function legalPageMetadata(slug: LegalPageSlug, locale: Locale): Promise<Metadata> {
  const page = getLegalPageOrThrow(slug);
  const t = await getTranslations({ locale, namespace: 'legal.descriptions' });
  const meta = pageMetadata({
    locale,
    path: legalPagePath(slug),
    title: localize(page.title, locale),
    description: t(slug),
  });
  return isLegalPageFinal(page) ? meta : { ...meta, robots: { index: false, follow: true } };
}

/** Paths of the approved legal pages, for the sitemap. */
export function indexableLegalPaths(): string[] {
  return getContent()
    .listLegalPages()
    .filter(isLegalPageFinal)
    .map((page) => legalPagePath(page.slug));
}
