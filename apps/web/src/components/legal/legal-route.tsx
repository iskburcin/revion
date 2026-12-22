import type { LegalPageSlug, Locale } from '@zarf/schemas';
import type { ReactNode } from 'react';
import { getContent } from '@/lib/content/static-repository';
import { getLegalPageOrThrow } from '@/lib/legal-pages';
import { LegalArticle } from './legal-article';

/** A legal page route body: loads the page, site identity and flags from the repository. */
export function LegalRoute({
  slug,
  locale,
  before,
  children,
  wide,
}: {
  slug: LegalPageSlug;
  locale: Locale;
  before?: ReactNode;
  children?: ReactNode;
  wide?: boolean;
}) {
  const content = getContent();
  return (
    <LegalArticle
      page={getLegalPageOrThrow(slug)}
      site={content.getSiteConfig()}
      flags={content.getContentFlags()}
      locale={locale}
      before={before}
      wide={wide}
    >
      {children}
    </LegalArticle>
  );
}
